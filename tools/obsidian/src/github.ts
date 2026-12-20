// Publishing one post straight through the GitHub API (Git Data API), so the
// phone needs neither GitSync nor Obsidian Git: compare the post file and its
// photo folder with master, show what would change, then one commit.
// The planning maths is in githubsync.ts, where `npm test` can check it.
import { App, arrayBufferToBase64, base64ToArrayBuffer, Modal, normalizePath, Notice, requestUrl, Setting } from "obsidian";
import {
  BACKUP_DIR, blobSha, stripDraft, inPullScope, inResetScope, LocalFile, parseRepo, planPublish, planPull, planReset, PublishPlan,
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
  if (res.status === 429) throw new GithubError(429, "GitHub's rate limit is used up for now. Try again in a while.");
  if (res.status === 403 && /rate limit/i.test(said)) throw new GithubError(403, "GitHub's rate limit is used up for now. Try again in a while.");
  if (res.status === 403) throw new GithubError(403, "The token can't use this repo's contents. It needs Contents: read (and write, for publishing) on this repository (Settings → hasib site → GitHub token).");
  if (res.status === 404) throw new GithubError(404, "GitHub can't see the repo with this token. Check the repo name in the settings, and that the token is allowed this repository.");
  throw new GithubError(res.status, `GitHub said ${res.status}${said ? `: ${said}` : ""}.`);
}

const encodePath = (p: string) => p.split("/").map(encodeURIComponent).join("/");

/**
 * One sync at a time, across publish/pull/reset/pull-this-post: two plans
 * made against the same master must never apply over each other. The lock
 * is held from the comparison until the confirm modal closes.
 */
let syncBusy: string | null = null;
function claimSync(what: string): boolean {
  if (syncBusy) {
    new Notice(`A ${syncBusy} is already in progress. Finish or cancel it first — two syncs at once could overwrite each other.`, 10000);
    return false;
  }
  syncBusy = what;
  return true;
}
function releaseSync() { syncBusy = null; }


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
  if (!claimSync("publish")) return;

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
      releaseSync();
      return void new Notice("Nothing to publish: GitHub already has this post and its photos, exactly as they are here.");
    }
    const remotePaths = new Set(remote.entries.filter(e => e.type === "blob").map(e => e.path));
    const localShas = new Map(local.map(f => [f.path, f.sha]));
    new ConfirmPublishModal(o, repo, remote.head, remote.baseTree, plan, remotePaths, localShas).open();
  } catch (e) {
    releaseSync();
    notice.hide();
    new Notice((e as Error).message, 10000);
  }
}

class ConfirmPublishModal extends Modal {
  private busy = false;
  private closed = false;

  constructor(
    private o: PublishOptions, private repo: string,
    private head: string, private baseTree: string,
    private plan: PublishPlan, private remotePaths: Set<string>,
    private localShas: Map<string, string>,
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
      // Re-read and re-hash everything first: a file edited after the
      // confirm list was shown must not go up unseen.
      const datas = new Map<string, ArrayBuffer>();
      for (const f of this.plan.upload) {
        const data = await byPath.get(f.path)!.read();
        if (await blobSha(data) !== this.localShas.get(f.path)) {
          throw new GithubError(0, `${f.path} changed on this device after the list above was made, so nothing was published. Run Publish again to see the new list.`);
        }
        datas.set(f.path, data);
      }
      const entries: { path: string; mode: string; type: string; sha: string | null }[] = [];
      for (const [i, f] of this.plan.upload.entries()) {
        status.setText(`Uploading ${f.path} (${i + 1} of ${this.plan.upload.length})…`);
        let data = datas.get(f.path)!;
        if (this.o.draft && f.path === this.o.postPath) {
          const stripped = stripDraft(new TextDecoder().decode(data));
          if (stripped === null) {
            throw new GithubError(0, "Couldn't remove the Draft line from the published copy, so nothing was published. Check the front matter at the top of the post.");
          }
          data = new TextEncoder().encode(stripped).buffer as ArrayBuffer;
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
        // A lost response may still have landed: ask GitHub where master is
        // before claiming failure (a retry would otherwise misreport).
        const ref = await api<{ object: { sha: string } }>(
          this.o.token, "GET", `/repos/${this.repo}/git/ref/heads/${BRANCH}`).catch(() => null);
        if (ref?.object.sha === commit.sha) {
          // It landed; fall through to success.
        } else if (e instanceof GithubError && e.status === 422) {
          // The branch moved after we compared: never force over someone else's commit.
          throw new GithubError(422, "GitHub's master moved while publishing, so nothing was overwritten. Pull or sync first, then publish again.");
        } else {
          throw e;
        }
      }
      if (this.o.draft) { try { await this.o.removeDraft(); } catch { /* published; local Draft line can go by hand */ } }
      this.busy = false;
      this.close();
      new Notice("Published to GitHub. The site is building…");
      this.o.onPublished();
    } catch (e) {
      status.setText((e as Error).message);
      status.addClass("is-warn");
      button.setButtonText("Try again");
      button.setDisabled(false);
      this.busy = false;
      if (this.closed) releaseSync();
    }
  }

  onClose() { this.closed = true; if (!this.busy) releaseSync(); this.contentEl.empty(); }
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
  if (!claimSync("pull")) return;
  let text: string;
  try {
    const res = await requestUrl({
      url: `https://api.github.com/repos/${repo}/contents/${encodePath(o.postPath)}?ref=${BRANCH}`,
      headers: { Accept: "application/vnd.github.raw+json", Authorization: `Bearer ${o.token}` },
      throw: false,
    });
    if (res.status === 404) { releaseSync(); return void new Notice("This post isn't on GitHub yet, so there's nothing to pull."); }
    if (res.status === 401 || res.status === 403) { releaseSync(); return void new Notice("GitHub rejected the token. Check Settings → hasib site → GitHub token.", 10000); }
    if (res.status !== 200) { releaseSync(); return void new Notice(`GitHub said ${res.status}.`); }
    text = res.text;
  } catch {
    releaseSync();
    return void new Notice("Can't reach GitHub. Check the connection and try again.");
  }
  new ConfirmPullModal(o.app, o.postPath, async () => {
    try {
      await o.apply(text);
      new Notice("Pulled from GitHub. Photos weren't pulled — sync the repo for those.");
    } catch (e) {
      new Notice(`Couldn't pull: ${(e as Error).message}`, 10000);
    }
  }).open();
}

class ConfirmPullModal extends Modal {
  private applying = false;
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
      this.applying = true;
      this.close();
      try { await this.apply(); } finally { releaseSync(); }
    }));
    actions.addButton(b => b.setButtonText("Cancel").onClick(() => this.close()));
  }
  onClose() { if (!this.applying) releaseSync(); this.contentEl.empty(); }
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
  if (!claimSync("pull")) return;

  const notice = new Notice("Comparing with GitHub…", 0);
  try {
    await o.flush();
    const remote = await remoteState(repo, o.token);
    const local = await localPullFiles(o);
    const plan = planPull(local, remote.entries);
    notice.hide();
    if (!plan.download.length && !plan.remove.length) {
      releaseSync();
      return void new Notice("Already up to date: posts, photos, data and the plugin match GitHub.");
    }
    new ConfirmPullAllModal(o, repo, remote.head, plan, new Map(local.map(f => [f.path, f.sha]))).open();
  } catch (e) {
    releaseSync();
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
  private closed = false;
  private deleteLocalOnly = false;

  constructor(private o: PullOptions, private repo: string, private head: string, private plan: PullPlan,
    private localShas: Map<string, string>) {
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
    fileList(el, "Different here and on GitHub — GitHub\u2019s copy wins, yours is backed up first", changed, true);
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
        text: "The plugin itself updates too, last of all, with the old copy backed up. Afterwards: turn hasib site off and on (or restart Obsidian).",
      });
    }
    if (this.plan.remove.length) {
      fileList(el, "Here, but not on GitHub — kept, unless you ask to delete", this.plan.remove, true);
      el.createDiv({
        cls: "hs-hint",
        text: "One of these may be a new draft that was never pushed. Deleted files are backed up first (in " + BACKUP_DIR + "/), so they can be brought back by hand.",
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
      const { done, deleted, pluginUpdated, backupDir } = await applyDownloadPlan(
        this.o, this.repo, this.head, this.plan, this.deleteLocalOnly, status, "Downloading", this.localShas);
      this.busy = false;
      this.close();
      new Notice(
        `Pulled ${done} file(s) from GitHub${deleted ? ` and deleted ${deleted}` : ""}.` +
        (backupDir ? ` Replaced/deleted copies are backed up in ${backupDir}/.` : "") +
        (pluginUpdated ? " The plugin updated: turn hasib site off and on." : ""),
        pluginUpdated ? 10000 : 5000);
    } catch (e) {
      status.setText((e as Error).message);
      status.addClass("is-warn");
      button.setButtonText("Try again");
      button.setDisabled(false);
      this.busy = false;
      if (this.closed) releaseSync();
    }
  }

  onClose() { this.closed = true; if (!this.busy) releaseSync(); this.contentEl.empty(); }
}

/**
 * Apply a download plan (pull or reset), in an order that can't lose work:
 * re-check master and every local file against the plan (anything edited
 * since the confirm list aborts the whole thing, untouched); download and
 * hash-verify every blob before writing any of them; back up each local
 * file before it is overwritten or deleted; write content first and the
 * plugin last, main.js last of all, so a dropped connection can't leave a
 * half-updated plugin that won't load to pull again. Partial progress is
 * reported in the thrown message; running again finishes the rest.
 */
async function applyDownloadPlan(
  o: PullOptions, repo: string, head: string, plan: PullPlan,
  deleteLocalOnly: boolean, status: HTMLElement, verb: string,
  localShas: Map<string, string>,
): Promise<{ done: number; deleted: number; pluginUpdated: boolean; backupDir: string | null }> {
  const adapter = o.app.vault.adapter;
  const vaultPath = (repoPath: string) =>
    normalizePath(o.siteRoot ? `${o.siteRoot}/${repoPath}` : repoPath);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const backupRoot = `${BACKUP_DIR}/${stamp}`;
  let done = 0, deleted = 0, backedUp = false;
  const mkdirs = async (target: string) => {
    const parts = target.split("/").slice(0, -1);
    for (let n = 1; n <= parts.length; n++) {
      const dir = parts.slice(0, n).join("/");
      if (!(await adapter.exists(dir))) await adapter.mkdir(dir);
    }
  };
  const backup = async (repoPath: string) => {
    const from = vaultPath(repoPath);
    if (!(await adapter.exists(from))) return;
    const to = vaultPath(`${backupRoot}/${repoPath}`);
    await mkdirs(to);
    await adapter.writeBinary(to, await adapter.readBinary(from));
    backedUp = true;
  };
  try {
    const ref = await api<{ object: { sha: string } }>(
      o.token, "GET", `/repos/${repo}/git/ref/heads/${BRANCH}`);
    if (ref.object.sha !== head) {
      throw new GithubError(0, "GitHub's master moved since the comparison, so nothing was changed. Run it again to see the new list.");
    }
    const touched = [...plan.download.map(f => f.path), ...(deleteLocalOnly ? plan.remove : [])];
    for (const path of touched) {
      const target = vaultPath(path);
      const planned = localShas.get(path);
      if (planned === undefined) {
        if (await adapter.exists(target)) {
          throw new GithubError(0, `${path} appeared on this device after the list was made, so nothing was changed. Run it again to see the new list.`);
        }
      } else if (!(await adapter.exists(target)) || await blobSha(await adapter.readBinary(target)) !== planned) {
        throw new GithubError(0, `${path} changed on this device after the list was made, so nothing was changed. Run it again to see the new list.`);
      }
    }
    const blobs = new Map<string, ArrayBuffer>();
    for (const [i, f] of plan.download.entries()) {
      status.setText(`${verb} ${f.path} (${i + 1} of ${plan.download.length})…`);
      const blob = await api<{ content: string; encoding: string }>(
        o.token, "GET", `/repos/${repo}/git/blobs/${f.sha}`);
      if (blob.encoding !== "base64") throw new GithubError(0, `GitHub sent ${f.path} in an unexpected form (${blob.encoding}).`);
      const data = base64ToArrayBuffer(blob.content.replace(/\n/g, ""));
      if (await blobSha(data) !== f.sha) {
        throw new GithubError(0, `${f.path} arrived damaged (its hash doesn't match GitHub's), so nothing was written. Try again.`);
      }
      blobs.set(f.path, data);
    }
    const rank = (path: string) =>
      path.endsWith("/main.js") && PULL_PLUGIN_FILES.includes(path) ? 2
        : PULL_PLUGIN_FILES.includes(path) ? 1 : 0;
    const ordered = [...plan.download].sort((a, b) => rank(a.path) - rank(b.path) || a.path.localeCompare(b.path));
    for (const f of ordered) {
      status.setText(`Writing ${f.path}…`);
      if (f.kind === "changed") await backup(f.path);
      const target = vaultPath(f.path);
      await mkdirs(target);
      await adapter.writeBinary(target, blobs.get(f.path)!);
      done++;
    }
    if (deleteLocalOnly) {
      const emptied = new Set<string>();
      for (const path of plan.remove) {
        status.setText(`Deleting ${path}…`);
        await backup(path);
        await adapter.remove(vaultPath(path));
        deleted++;
        const parts = path.split("/").slice(0, -1);
        for (let n = 1; n <= parts.length; n++) emptied.add(parts.slice(0, n).join("/"));
      }
      for (const dir of [...emptied].sort((a, b) => b.length - a.length)) {
        try {
          const { files, folders } = await adapter.list(vaultPath(dir));
          if (!files.length && !folders.length) await adapter.rmdir(vaultPath(dir), false);
        } catch { /* already gone, or not empty after all */ }
      }
    }
  } catch (e) {
    const partial = done || deleted
      ? ` ${done} file(s) were already written${deleted ? ` and ${deleted} deleted` : ""}` +
        `${backedUp ? `; replaced copies are backed up in ${backupRoot}/` : ""}; running it again will finish the rest.`
      : "";
    throw new Error((e as Error).message + partial);
  }
  const pluginUpdated = plan.download.some(f =>
    PULL_PLUGIN_FILES.includes(f.path) && !f.path.endsWith("/site.css") && f.path !== ".obsidian/types.json");
  return { done, deleted, pluginUpdated, backupDir: backedUp ? backupRoot : null };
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
      const parts = repoPath.split("/");
      const top = parts[0];
      // Never descend into git, Obsidian's own folders, backups, trash, or build output.
      if (top === ".git" || top === ".obsidian" || top === ".trash" || top === BACKUP_DIR
        || parts.some(part => RESET_SKIP_DIRS.includes(part))) continue;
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
  if (!claimSync("reset")) return;

  const notice = new Notice("Comparing the whole vault with GitHub…", 0);
  try {
    await o.flush();
    const remote = await remoteState(repo, o.token);
    const local = await localResetFiles(o);
    const plan = planReset(local, remote.entries);
    notice.hide();
    if (!plan.download.length && !plan.remove.length) {
      releaseSync();
      return void new Notice("Already exactly as GitHub has it — nothing to reset.");
    }
    new ConfirmResetModal(o, repo, remote.head, plan, new Map(local.map(f => [f.path, f.sha]))).open();
  } catch (e) {
    releaseSync();
    notice.hide();
    new Notice((e as Error).message, 10000);
  }
}

class ConfirmResetModal extends Modal {
  private busy = false;
  private closed = false;

  constructor(private o: PullOptions, private repo: string, private head: string, private plan: PullPlan,
    private localShas: Map<string, string>) {
    super(o.app);
  }

  onOpen() {
    this.modalEl.addClass("hs-modal");
    const el = this.contentEl;
    this.setTitle("Reset to GitHub?");
    el.createDiv({
      cls: "hs-hint is-warn",
        text: `This makes this device exactly match ${this.repo} (${BRANCH}). Every file overwritten or deleted is first backed up in ${BACKUP_DIR}/, so it can be brought back by hand — but the vault itself will match GitHub exactly.`,
    });
    const fresh = this.plan.download.filter(f => f.kind === "new").map(f => f.path);
    const changed = this.plan.download.filter(f => f.kind === "changed").map(f => f.path);
    fileList(el, "New from GitHub", fresh);
    fileList(el, "Different here and on GitHub — overwritten by GitHub's copy, yours backed up first", changed, true);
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
        text: "The plugin itself is reset too, last of all, with the old copy backed up. Afterwards: turn hasib site off and on (or restart Obsidian).",
      });
    }
    el.createDiv({
      cls: "hs-hint",
        text: `Never touched: .git, Obsidian's settings and workspace, the plugin's settings and token, backups (${BACKUP_DIR}/), trash, and build output (${RESET_SKIP_DIRS.map(d => d + "/").join(", ")}). The plugin's own files and .obsidian/types.json are the one exception inside .obsidian/.` +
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
      const { done, deleted, pluginUpdated, backupDir } = await applyDownloadPlan(
        this.o, this.repo, this.head, this.plan, true, status, "Downloading", this.localShas);
      this.busy = false;
      this.close();
      new Notice(
        `Reset to GitHub: ${done} file(s) downloaded, ${deleted} deleted. This device now matches GitHub.` +
        (backupDir ? ` Replaced/deleted copies are backed up in ${backupDir}/.` : "") +
        (pluginUpdated ? " The plugin was reset too: turn hasib site off and on." : ""),
        10000);
    } catch (e) {
      status.setText((e as Error).message);
      status.addClass("is-warn");
      button.setButtonText("Try again");
      button.setDisabled(false);
      this.busy = false;
      if (this.closed) releaseSync();
    }
  }

  onClose() { this.closed = true; if (!this.busy) releaseSync(); this.contentEl.empty(); }
}
