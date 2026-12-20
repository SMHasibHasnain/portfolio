// Publishing one post straight through the GitHub API (Git Data API), so the
// phone needs neither GitSync nor Obsidian Git: compare the post file and its
// photo folder with master, show what would change, then one commit.
// The planning maths is in githubsync.ts, where `npm test` can check it.
import { App, arrayBufferToBase64, base64ToArrayBuffer, Modal, normalizePath, Notice, requestUrl, Setting } from "obsidian";
import {
  blobSha, inPullScope, inResetScope, LocalFile, parseRepo, planPublish, planPull, planReset, PublishPlan,
  PULL_DIRS, PULL_PLUGIN_FILES, PullPlan, RESET_SKIP_DIRS, RemoteEntry,
} from "./githubsync";

const BRANCH = "master";

export interface PublishFile {
  /** Path in the repo, e.g. "input/tech/my-post.md". */
  path: string;
  read: () => Promise<ArrayBuffer>;
}

export interface PublishOptions {
  app: App;
  repo: string | null;
  token: string;
  /** The post's title, for the modal and the commit message. */
  title: string;
  /** Repo path of the post file itself (one of `files`). */
  postPath: string;
  /** The post file and everything in its photo folder. */
  files: PublishFile[];
  /** Repo path of the photo folder, e.g. "photos/my-post". */
  photoDir: string;
  /** The post still has Draft: true; publishing removes it first. */
  draft: boolean;
  /** Photo folder shared with another post: never delete remote files from it. */
  sharedFolder?: boolean;
  removeDraft: () => Promise<void>;
  /** After the commit lands (watch the deploy). */
  onPublished: () => void;
}

class GithubError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** One GitHub API call; turns the failures worth explaining into plain words. */
async function api<T>(token: string, method: string, path: string, body?: unknown): Promise<T> {
  let res;
  try {
    res = await requestUrl({
      url: `https://api.github.com${path}`,
      method,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      throw: false,
    });
  } catch {
    throw new GithubError(0, "Can't reach GitHub. Check the connection and try again.");
  }
  if (res.status >= 200 && res.status < 300) return res.json as T;
  const said = (res.json as { message?: string } | null)?.message ?? "";
  if (res.status === 401) throw new GithubError(401, "GitHub rejected the token. Make a new fine-grained token and put it in Settings → hasib site → GitHub token.");
  if (res.status === 403 && /rate limit/i.test(said)) throw new GithubError(403, "GitHub's rate limit is used up for now. Try again in a while.");
  if (res.status === 403) throw new GithubError(403, "The token can't use this repo's contents. It needs Contents: read (and write, for publishing) on this repository (Settings → hasib site → GitHub token).");
  if (res.status === 404) throw new GithubError(404, "GitHub can't see the repo with this token. Check the repo name in the settings, and that the token is allowed this repository.");
  throw new GithubError(res.status, `GitHub said ${res.status}${said ? `: ${said}` : ""}.`);
}

const encodePath = (p: string) => p.split("/").map(encodeURIComponent).join("/");

/** What master looks like now: the head commit, its tree, and every file in it. */
async function remoteState(repo: string, token: string) {
  const ref = await api<{ object: { sha: string } }>(token, "GET", `/repos/${repo}/git/ref/heads/${BRANCH}`);
  const commit = await api<{ tree: { sha: string } }>(token, "GET", `/repos/${repo}/git/commits/${ref.object.sha}`);
  const tree = await api<{ tree: RemoteEntry[]; truncated?: boolean }>(
    token, "GET", `/repos/${repo}/git/trees/${commit.tree.sha}?recursive=1`);
  if (tree.truncated) throw new GithubError(0, "The repo's file list is too long to compare safely. Sync with GitSync instead.");
  return { head: ref.object.sha, baseTree: commit.tree.sha, entries: tree.tree };
}

/**
 * Publish the post with the GitHub API. Shows a confirm modal listing exactly
 * which files go up (and which photos are deleted) before committing anything.
 */
export async function publishWithGithub(o: PublishOptions): Promise<void> {
  const repo = o.repo && parseRepo(o.repo) ? o.repo.trim().replace(/\.git$/, "") : null;
  if (!repo) return void new Notice("Set the GitHub repo (owner/name) in Settings → hasib site first.");
  if (!o.token) return void new Notice("Publishing with GitHub needs a token: a fine-grained token with Contents: read and write on this repo, in Settings → hasib site → GitHub token.", 10000);

  const notice = new Notice("Comparing with GitHub…", 0);
  try {
    const remote = await remoteState(repo, o.token);
    const local = await Promise.all(o.files.map(async f => ({ path: f.path, sha: await blobSha(await f.read()) })));
    const plan = planPublish(local, remote.entries, o.photoDir);
    // A shared folder's other post may use files this device doesn't have:
    // deleting them from GitHub would break that post.
    if (o.sharedFolder) plan.remove = [];
    // Removing Draft changes the post file even when it already matches GitHub.
    if (o.draft && plan.unchanged.includes(o.postPath)) {
      plan.unchanged = plan.unchanged.filter(p => p !== o.postPath);
      plan.upload.unshift({ path: o.postPath, sha: "" });
    }
    notice.hide();
    if (!plan.upload.length && !plan.remove.length) {
      return void new Notice("Nothing to publish: GitHub already has this post and its photos, exactly as they are here.");
    }
    const remotePaths = new Set(remote.entries.filter(e => e.type === "blob").map(e => e.path));
    new ConfirmPublishModal(o, repo, remote.head, remote.baseTree, plan, remotePaths).open();
  } catch (e) {
    notice.hide();
    new Notice((e as Error).message, 10000);
  }
}

class ConfirmPublishModal extends Modal {
  private busy = false;

  constructor(
    private o: PublishOptions, private repo: string,
    private head: string, private baseTree: string,
    private plan: PublishPlan, private remotePaths: Set<string>,
  ) { super(o.app); }

  onOpen() {
    this.modalEl.addClass("hs-modal");
    const el = this.contentEl;
    this.setTitle("Publish with GitHub");
    el.createDiv({
      cls: "hs-hint",
      text: `One commit to ${this.repo} (${BRANCH}): “${this.o.title}” and its photos. Nothing else in the repo is touched.`,
    });
    if (this.o.draft) el.createDiv({ cls: "hs-hint", text: "Draft is removed in the published copy only; this device keeps it until GitHub confirms, so a failed publish stays a draft." });
    if (this.o.sharedFolder) el.createDiv({ cls: "hs-hint", text: "This photo folder is shared with another post, so nothing is deleted from it on GitHub." });
    const list = el.createEl("ul", { cls: "hs-issues" });
    for (const f of this.plan.upload) {
      const li = list.createEl("li", { cls: "hs-issue" });
      li.createSpan({ text: `${this.remotePaths.has(f.path) ? "Changed" : "New"}: ` });
      li.createSpan({ cls: "hs-file", text: f.path });
    }
    for (const path of this.plan.remove) {
      const li = list.createEl("li", { cls: "hs-issue is-warn" });
      li.createSpan({ text: "Deleted on GitHub (gone from the photo folder here): " });
      li.createSpan({ cls: "hs-file", text: path });
    }
    if (this.plan.unchanged.length) {
      el.createDiv({ cls: "hs-hint", text: `${this.plan.unchanged.length} file(s) already match GitHub and aren't sent again.` });
    }
    el.createDiv({
      cls: "hs-hint",
      text: "If the same post was changed on another device and not pulled here, those changes are overwritten. Pull or sync first if in doubt.",
    });
    const status = el.createDiv({ cls: "hs-hint" });
    const actions = new Setting(el);
    actions.addButton(b => b.setButtonText("Publish").setCta().onClick(() => void this.publish(b, status)));
    actions.addButton(b => b.setButtonText("Cancel").onClick(() => { if (!this.busy) this.close(); }));
  }

  private async publish(button: { setButtonText(t: string): void; setDisabled(d: boolean): void }, status: HTMLElement) {
    if (this.busy) return;
    this.busy = true;
    button.setDisabled(true);
    try {
      // The published copy has Draft stripped in flight; the local file keeps
      // it until GitHub confirms the commit, so failure leaves a draft.
      const byPath = new Map(this.o.files.map(f => [f.path, f]));
      const entries: { path: string; mode: string; type: string; sha: string | null }[] = [];
      for (const [i, f] of this.plan.upload.entries()) {
        status.setText(`Uploading ${f.path} (${i + 1} of ${this.plan.upload.length})…`);
        let data = await byPath.get(f.path)!.read();
        if (this.o.draft && f.path === this.o.postPath) {
          const text = new TextDecoder().decode(data);
          data = new TextEncoder().encode(text.replace(/^(---\r?\n[\s\S]*?\r?\n)Draft:[^\n]*\r?\n/, "$1")).buffer as ArrayBuffer;
        }
        const blob = await api<{ sha: string }>(this.o.token, "POST", `/repos/${this.repo}/git/blobs`, {
          content: arrayBufferToBase64(data),
          encoding: "base64",
        });
        entries.push({ path: f.path, mode: "100644", type: "blob", sha: blob.sha });
      }
      for (const path of this.plan.remove) entries.push({ path, mode: "100644", type: "blob", sha: null });
      status.setText("Committing…");
      const tree = await api<{ sha: string }>(this.o.token, "POST", `/repos/${this.repo}/git/trees`,
        { base_tree: this.baseTree, tree: entries });
      const commit = await api<{ sha: string }>(this.o.token, "POST", `/repos/${this.repo}/git/commits`, {
        message: `${this.o.draft ? "Publish" : "Update"} post: ${this.o.title}`,
        tree: tree.sha,
        parents: [this.head],
      });
      try {
        await api(this.o.token, "PATCH", `/repos/${this.repo}/git/refs/heads/${BRANCH}`,
          { sha: commit.sha, force: false });
      } catch (e) {
        // The branch moved after we compared: never force over someone else's commit.
        if (e instanceof GithubError && e.status === 422) {
          throw new GithubError(422, "GitHub's master moved while publishing, so nothing was overwritten. Pull or sync first, then publish again.");
        }
        throw e;
      }
      if (this.o.draft) { try { await this.o.removeDraft(); } catch { /* published; local Draft line can go by hand */ } }
      this.close();
      new Notice("Published to GitHub. The site is building…");
      this.o.onPublished();
    } catch (e) {
      status.setText((e as Error).message);
      status.addClass("is-warn");
      button.setButtonText("Try again");
      button.setDisabled(false);
      this.busy = false;
    }
  }

  onClose() { this.contentEl.empty(); }
}

/**
 * Pull just this post's file from GitHub, overwriting the local copy after a
 * confirm. Photos aren't pulled — for those, sync the whole repo.
 */
export async function pullPostFromGithub(o: {
  app: App; repo: string | null; token: string; postPath: string;
  apply: (text: string) => Promise<void>;
}): Promise<void> {
  const repo = o.repo && parseRepo(o.repo) ? o.repo.trim().replace(/\.git$/, "") : null;
  if (!repo) return void new Notice("Set the GitHub repo (owner/name) in Settings → hasib site first.");
  if (!o.token) return void new Notice("Pulling from GitHub needs a token in Settings → hasib site → GitHub token (Contents: read is enough for pulling).", 10000);
  let text: string;
  try {
    const res = await requestUrl({
      url: `https://api.github.com/repos/${repo}/contents/${encodePath(o.postPath)}?ref=${BRANCH}`,
      headers: { Accept: "application/vnd.github.raw+json", Authorization: `Bearer ${o.token}` },
      throw: false,
    });
    if (res.status === 404) return void new Notice("This post isn't on GitHub yet, so there's nothing to pull.");
    if (res.status === 401 || res.status === 403) return void new Notice("GitHub rejected the token. Check Settings → hasib site → GitHub token.", 10000);
    if (res.status !== 200) return void new Notice(`GitHub said ${res.status}.`);
    text = res.text;
  } catch {
    return void new Notice("Can't reach GitHub. Check the connection and try again.");
  }
  new ConfirmPullModal(o.app, o.postPath, async () => {
    await o.apply(text);
    new Notice("Pulled from GitHub. Photos weren't pulled — sync the repo for those.");
  }).open();
}

class ConfirmPullModal extends Modal {
  constructor(app: App, private path: string, private apply: () => Promise<void>) { super(app); }
  onOpen() {
    this.modalEl.addClass("hs-modal");
    this.setTitle("Pull this post from GitHub?");
    this.contentEl.createDiv({
      cls: "hs-hint",
      text: `The copy of ${this.path} on GitHub replaces the one here. Any changes on this device that aren't on GitHub yet are lost. Photos aren't pulled.`,
    });
    const actions = new Setting(this.contentEl);
    actions.addButton(b => b.setButtonText("Replace with GitHub's copy").setWarning().onClick(async () => {
      this.close();
      await this.apply();
    }));
    actions.addButton(b => b.setButtonText("Cancel").onClick(() => this.close()));
  }
  onClose() { this.contentEl.empty(); }
}

export interface PullOptions {
  app: App;
  repo: string | null;
  token: string;
  /** Vault folder the repo root sits in ("" when the vault is the repo). */
  siteRoot: string;
  /** Repo paths currently open in an editor, to warn before overwriting them. */
  openPaths: string[];
  /** Save every open editor first, so unsaved typing is compared, not lost unseen. */
  flush: () => Promise<void>;
}

/** Every file in the pull scope on this device, hashed the way git would. */
async function localPullFiles(o: PullOptions): Promise<LocalFile[]> {
  const adapter = o.app.vault.adapter;
  const vaultPath = (repoPath: string) => normalizePath(o.siteRoot ? `${o.siteRoot}/${repoPath}` : repoPath);
  const found: string[] = [];
  const walk = async (dir: string): Promise<void> => {
    const target = dir ? vaultPath(dir) : o.siteRoot;
    if (target && !(await adapter.exists(target))) return;
    const { files, folders } = await adapter.list(target);
    for (const f of files) {
      const repoPath = o.siteRoot && f.startsWith(o.siteRoot + "/") ? f.slice(o.siteRoot.length + 1) : f;
      if (inPullScope(repoPath)) found.push(repoPath);
    }
    for (const folder of folders) {
      const repoPath = o.siteRoot && folder.startsWith(o.siteRoot + "/") ? folder.slice(o.siteRoot.length + 1) : folder;
      await walk(repoPath);
    }
  };
  for (const dir of PULL_DIRS) await walk(dir);
  for (const f of PULL_PLUGIN_FILES) {
    if (await adapter.exists(vaultPath(f))) found.push(f);
  }
  const out: LocalFile[] = [];
  for (const path of [...new Set(found)].sort()) {
    out.push({ path, sha: await blobSha(await adapter.readBinary(vaultPath(path))) });
  }
  return out;
}

/**
 * Pull the writing vault from GitHub through the API — posts, photos, data and
 * the plugin itself — so the phone needs no GitSync. Shows a confirm modal
 * first; files GitHub doesn't have are only deleted if asked for explicitly,
 * because one of them may be a draft that was never pushed.
 */
export async function pullFromGithub(o: PullOptions): Promise<void> {
  const repo = o.repo && parseRepo(o.repo) ? o.repo.trim().replace(/\.git$/, "") : null;
  if (!repo) return void new Notice("Set the GitHub repo (owner/name) in Settings → hasib site first.");
  if (!o.token) return void new Notice("Pulling from GitHub needs a token in Settings → hasib site → GitHub token (Contents: read is enough for pulling).", 10000);

  const notice = new Notice("Comparing with GitHub…", 0);
  try {
    await o.flush();
    const remote = await remoteState(repo, o.token);
    const plan = planPull(await localPullFiles(o), remote.entries);
    notice.hide();
    if (!plan.download.length && !plan.remove.length) {
      return void new Notice("Already up to date: posts, photos, data and the plugin match GitHub.");
    }
    new ConfirmPullAllModal(o, repo, remote.head, plan).open();
  } catch (e) {
    notice.hide();
    new Notice((e as Error).message, 10000);
  }
}

const LIST_CAP = 40;

/** A capped file list: the first few, then how many more there are. */
function fileList(el: HTMLElement, title: string, paths: string[], warn = false) {
  if (!paths.length) return;
  el.createDiv({ cls: "hs-hint", text: `${title} (${paths.length}):` });
  const list = el.createEl("ul", { cls: "hs-issues" });
  for (const path of paths.slice(0, LIST_CAP)) {
    const li = list.createEl("li", { cls: `hs-issue${warn ? " is-warn" : ""}` });
    li.createSpan({ cls: "hs-file", text: path });
  }
  if (paths.length > LIST_CAP) {
    el.createDiv({ cls: "hs-hint", text: `…and ${paths.length - LIST_CAP} more.` });
  }
}

class ConfirmPullAllModal extends Modal {
  private busy = false;
  private deleteLocalOnly = false;

  constructor(private o: PullOptions, private repo: string, private head: string, private plan: PullPlan) {
    super(o.app);
  }

  onOpen() {
    this.modalEl.addClass("hs-modal");
    const el = this.contentEl;
    this.setTitle("Pull from GitHub");
    el.createDiv({
      cls: "hs-hint",
      text: `From ${this.repo} (${BRANCH}): posts and site text (input/), photos, data, and the plugin itself. Site code and tools aren't touched.`,
    });
    const fresh = this.plan.download.filter(f => f.kind === "new").map(f => f.path);
    const changed = this.plan.download.filter(f => f.kind === "changed").map(f => f.path);
    fileList(el, "New here", fresh);
    fileList(el, "Changed on GitHub — the copy here is overwritten", changed, true);
    const openChanged = changed.filter(p => this.o.openPaths.includes(p));
    if (openChanged.length) {
      el.createDiv({
        cls: "hs-hint is-warn",
        text: `Open in the editor right now and will be overwritten: ${openChanged.join(", ")}. Unsaved typing in them was saved first, but it will still be replaced by GitHub's copy.`,
      });
    }
    if (this.plan.download.some(f => PULL_PLUGIN_FILES.includes(f.path))) {
      el.createDiv({
        cls: "hs-hint",
        text: "The plugin itself updates too. Afterwards: turn hasib site off and on (or restart Obsidian), then pull once more — the first pull brings the new plugin, the second brings its preview styles (site.css).",
      });
    }
    if (this.plan.remove.length) {
      fileList(el, "Here, but not on GitHub — kept, unless you ask to delete", this.plan.remove, true);
      el.createDiv({
        cls: "hs-hint",
        text: "One of these may be a new draft that was never pushed. Deleting can't be undone.",
      });
      new Setting(el)
        .setName("Also delete those files")
        .setDesc("Off by default. On: this device matches GitHub exactly in the pulled folders.")
        .addToggle(t => t.setValue(false).onChange(v => (this.deleteLocalOnly = v)));
    }
    if (this.plan.unchanged.length) {
      el.createDiv({ cls: "hs-hint", text: `${this.plan.unchanged.length} file(s) already match GitHub.` });
    }
    const status = el.createDiv({ cls: "hs-hint" });
    const actions = new Setting(el);
    actions.addButton(b => b.setButtonText("Pull").setCta().onClick(() => void this.pull(b, status)));
    actions.addButton(b => b.setButtonText("Cancel").onClick(() => { if (!this.busy) this.close(); }));
  }

  private async pull(button: { setButtonText(t: string): void; setDisabled(d: boolean): void }, status: HTMLElement) {
    if (this.busy) return;
    this.busy = true;
    button.setDisabled(true);
    try {
      const { done, deleted, pluginUpdated } = await applyDownloadPlan(
        this.o, this.repo, this.head, this.plan, this.deleteLocalOnly, status, "Downloading");
      this.close();
      new Notice(
        `Pulled ${done} file(s) from GitHub${deleted ? ` and deleted ${deleted}` : ""}.` +
        (pluginUpdated ? " The plugin updated: turn hasib site off and on, then pull once more for its preview styles." : ""),
        pluginUpdated ? 10000 : 5000);
    } catch (e) {
      status.setText((e as Error).message);
      status.addClass("is-warn");
      button.setButtonText("Try again");
      button.setDisabled(false);
      this.busy = false;
    }
  }

  onClose() { this.contentEl.empty(); }
}

/**
 * Apply a download plan (pull or reset): re-check head, download new/changed,
 * delete local-only if asked, tidy folders left empty. Partial progress is
 * reported in the thrown message; running again finishes the rest.
 */
async function applyDownloadPlan(
  o: PullOptions, repo: string, head: string, plan: PullPlan,
  deleteLocalOnly: boolean, status: HTMLElement, verb: string,
): Promise<{ done: number; deleted: number; pluginUpdated: boolean }> {
  const adapter = o.app.vault.adapter;
  const vaultPath = (repoPath: string) =>
    normalizePath(o.siteRoot ? `${o.siteRoot}/${repoPath}` : repoPath);
  let done = 0, deleted = 0;
  try {
    // If master moved since the comparison, the plan may be stale: start over
    // rather than apply a mixture of two versions.
    const ref = await api<{ object: { sha: string } }>(
      o.token, "GET", `/repos/${repo}/git/ref/heads/${BRANCH}`);
    if (ref.object.sha !== head) {
      throw new GithubError(0, "GitHub's master moved since the comparison, so nothing was changed. Run it again to see the new list.");
    }
    for (const [i, f] of plan.download.entries()) {
      status.setText(`${verb} ${f.path} (${i + 1} of ${plan.download.length})…`);
      const blob = await api<{ content: string; encoding: string }>(
        o.token, "GET", `/repos/${repo}/git/blobs/${f.sha}`);
      if (blob.encoding !== "base64") throw new GithubError(0, `GitHub sent ${f.path} in an unexpected form (${blob.encoding}).`);
      const target = vaultPath(f.path);
      // Make the folder chain a level at a time (mkdir isn't recursive everywhere).
      const parts = target.split("/").slice(0, -1);
      for (let n = 1; n <= parts.length; n++) {
        const dir = parts.slice(0, n).join("/");
        if (!(await adapter.exists(dir))) await adapter.mkdir(dir);
      }
      await adapter.writeBinary(target, base64ToArrayBuffer(blob.content.replace(/\n/g, "")));
      done++;
    }
    if (deleteLocalOnly) {
      const emptied = new Set<string>();
      for (const path of plan.remove) {
        status.setText(`Deleting ${path}…`);
        await adapter.remove(vaultPath(path));
        deleted++;
        const parts = path.split("/").slice(0, -1);
        for (let n = 1; n <= parts.length; n++) emptied.add(parts.slice(0, n).join("/"));
      }
      // Folders the deletions left empty go too, deepest first; one that
      // still holds something (or won't go) is simply left.
      for (const dir of [...emptied].sort((a, b) => b.length - a.length)) {
        try {
          const { files, folders } = await adapter.list(vaultPath(dir));
          if (!files.length && !folders.length) await adapter.rmdir(vaultPath(dir), false);
        } catch { /* already gone, or not empty after all */ }
      }
    }
  } catch (e) {
    const partial = done || deleted
      ? ` ${done} file(s) were already downloaded${deleted ? ` and ${deleted} deleted` : ""}; running it again will finish the rest.`
      : "";
    throw new Error((e as Error).message + partial);
  }
  return { done, deleted, pluginUpdated: plan.download.some(f => PULL_PLUGIN_FILES.includes(f.path)) };
}

/** Every file in the reset scope on this device, hashed the way git would. */
async function localResetFiles(o: PullOptions): Promise<LocalFile[]> {
  const adapter = o.app.vault.adapter;
  const vaultPath = (repoPath: string) => normalizePath(o.siteRoot ? `${o.siteRoot}/${repoPath}` : repoPath);
  const toRepo = (vault: string) =>
    o.siteRoot && vault.startsWith(o.siteRoot + "/") ? vault.slice(o.siteRoot.length + 1) : vault;
  const found: string[] = [];
  const walk = async (dir: string): Promise<void> => {
    const target = dir ? vaultPath(dir) : o.siteRoot;
    if (target && !(await adapter.exists(target))) return;
    const { files, folders } = await adapter.list(target);
    for (const f of files) {
      const repoPath = toRepo(f);
      if (inResetScope(repoPath)) found.push(repoPath);
    }
    for (const folder of folders) {
      const repoPath = toRepo(folder);
      const top = repoPath.split("/")[0];
      // Never descend into git, Obsidian's own folders, or build output.
      if (top === ".git" || top === ".obsidian" || RESET_SKIP_DIRS.includes(top)) continue;
      await walk(repoPath);
    }
  };
  await walk("");
  for (const f of PULL_PLUGIN_FILES) {
    if (await adapter.exists(vaultPath(f))) found.push(f);
  }
  const out: LocalFile[] = [];
  for (const path of [...new Set(found)].sort()) {
    out.push({ path, sha: await blobSha(await adapter.readBinary(vaultPath(path))) });
  }
  return out;
}

/**
 * Reset the whole vault to GitHub's master: download everything new/changed,
 * delete everything here that GitHub doesn't have. The escape hatch for a
 * device full of experiments. Git's folder, Obsidian's settings/workspace,
 * the plugin's data.json (token + settings) and build output are never
 * touched. Irreversible, so the confirm asks for the word RESET.
 */
export async function resetToGithub(o: PullOptions): Promise<void> {
  const repo = o.repo && parseRepo(o.repo) ? o.repo.trim().replace(/\.git$/, "") : null;
  if (!repo) return void new Notice("Set the GitHub repo (owner/name) in Settings → hasib site first.");
  if (!o.token) return void new Notice("Resetting to GitHub needs a token in Settings → hasib site → GitHub token (Contents: read is enough).", 10000);

  const notice = new Notice("Comparing the whole vault with GitHub…", 0);
  try {
    await o.flush();
    const remote = await remoteState(repo, o.token);
    const plan = planReset(await localResetFiles(o), remote.entries);
    notice.hide();
    if (!plan.download.length && !plan.remove.length) {
      return void new Notice("Already exactly as GitHub has it — nothing to reset.");
    }
    new ConfirmResetModal(o, repo, remote.head, plan).open();
  } catch (e) {
    notice.hide();
    new Notice((e as Error).message, 10000);
  }
}

class ConfirmResetModal extends Modal {
  private busy = false;

  constructor(private o: PullOptions, private repo: string, private head: string, private plan: PullPlan) {
    super(o.app);
  }

  onOpen() {
    this.modalEl.addClass("hs-modal");
    const el = this.contentEl;
    this.setTitle("Reset to GitHub?");
    el.createDiv({
      cls: "hs-hint is-warn",
      text: `This makes this device exactly match ${this.repo} (${BRANCH}). Every change here that isn't on GitHub is lost, and every file here that GitHub doesn't have is deleted. This can't be undone.`,
    });
    const fresh = this.plan.download.filter(f => f.kind === "new").map(f => f.path);
    const changed = this.plan.download.filter(f => f.kind === "changed").map(f => f.path);
    fileList(el, "New from GitHub", fresh);
    fileList(el, "Changed here — overwritten by GitHub's copy", changed, true);
    fileList(el, "Only here — deleted", this.plan.remove, true);
    const openHit = [...changed, ...this.plan.remove].filter(p => this.o.openPaths.includes(p));
    if (openHit.length) {
      el.createDiv({
        cls: "hs-hint is-warn",
        text: `Open in the editor right now and will be overwritten or deleted: ${openHit.join(", ")}.`,
      });
    }
    if (this.plan.download.some(f => PULL_PLUGIN_FILES.includes(f.path))) {
      el.createDiv({
        cls: "hs-hint",
        text: "The plugin itself is reset too. Afterwards: turn hasib site off and on (or restart Obsidian), then pull once more for its preview styles (site.css).",
      });
    }
    el.createDiv({
      cls: "hs-hint",
      text: `Never touched: .git, Obsidian's settings and workspace, the plugin's settings and token, and build output (${RESET_SKIP_DIRS.map(d => d + "/").join(", ")}).` +
        (this.plan.unchanged.length ? ` ${this.plan.unchanged.length} file(s) already match GitHub.` : ""),
    });
    const status = el.createDiv({ cls: "hs-hint" });
    const actions = new Setting(el);
    let resetButton: { setButtonText(t: string): void; setDisabled(d: boolean): void } | null = null;
    new Setting(el)
      .setName("Type RESET to confirm")
      .addText(t => t.setPlaceholder("RESET").onChange(v => resetButton?.setDisabled(v.trim() !== "RESET")));
    actions.addButton(b => {
      resetButton = b;
      b.setButtonText("Reset everything").setWarning().setDisabled(true)
        .onClick(() => void this.reset(b, status));
    });
    actions.addButton(b => b.setButtonText("Cancel").onClick(() => { if (!this.busy) this.close(); }));
  }

  private async reset(button: { setButtonText(t: string): void; setDisabled(d: boolean): void }, status: HTMLElement) {
    if (this.busy) return;
    this.busy = true;
    button.setDisabled(true);
    try {
      const { done, deleted, pluginUpdated } = await applyDownloadPlan(
        this.o, this.repo, this.head, this.plan, true, status, "Downloading");
      this.close();
      new Notice(
        `Reset to GitHub: ${done} file(s) downloaded, ${deleted} deleted. This device now matches GitHub.` +
        (pluginUpdated ? " The plugin was reset too: turn hasib site off and on, then pull once more." : ""),
        10000);
    } catch (e) {
      status.setText((e as Error).message);
      status.addClass("is-warn");
      button.setButtonText("Try again");
      button.setDisabled(false);
      this.busy = false;
    }
  }

  onClose() { this.contentEl.empty(); }
}
