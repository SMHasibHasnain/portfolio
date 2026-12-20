// Publishing one post through the GitHub API, the parts that don't need Obsidian:
// working out what changed, and the blob hash git would give a file. Kept free of
// the Obsidian API so `npm test` can check it (test/githubsync.test.mjs).
// The HTTP calls and the confirm modal live in github.ts.

/** A file in the vault, with the blob SHA git would give its contents. */
export interface LocalFile {
  /** Path in the repo, e.g. "input/tech/my-post.md" (no siteRoot prefix). */
  path: string;
  sha: string;
}

/** One entry of the remote tree, as the GitHub API returns it. */
export interface RemoteEntry {
  path: string;
  type: string; // "blob" | "tree" | "commit"
  sha: string;
}

export interface PublishPlan {
  /** New or changed files to upload. */
  upload: LocalFile[];
  /** Repo paths to delete (in the post's photo folder remotely, gone locally). */
  remove: string[];
  /** Files already identical on GitHub. */
  unchanged: string[];
}

/**
 * What a publish has to do. `local` is the post file plus its photo folder;
 * `photoDir` is that folder's repo path ("photos/<post>"). Only files directly
 * in the photo folder are ever deleted — the post file itself is never removed,
 * and nothing outside the post + its photos is touched.
 */
export function planPublish(local: LocalFile[], remote: RemoteEntry[], photoDir: string): PublishPlan {
  const remoteBlobs = new Map(remote.filter(e => e.type === "blob").map(e => [e.path, e.sha]));
  const plan: PublishPlan = { upload: [], remove: [], unchanged: [] };
  for (const f of local) {
    if (remoteBlobs.get(f.path) === f.sha) plan.unchanged.push(f.path);
    else plan.upload.push(f);
  }
  const prefix = photoDir.replace(/\/+$/, "") + "/";
  const localPaths = new Set(local.map(f => f.path));
  for (const path of remoteBlobs.keys()) {
    if (path.startsWith(prefix) && !path.slice(prefix.length).includes("/") && !localPaths.has(path)) {
      plan.remove.push(path);
    }
  }
  plan.remove.sort();
  return plan;
}

/**
 * What "Pull from GitHub" may touch: everything needed to write on the phone —
 * posts and site text (input/), photos, the data files, and the plugin itself
 * so updates arrive too. Site code, tools/ and build output stay out: the
 * phone never needs them, and not touching them can't break anything.
 */
export const PULL_DIRS = ["input", "photos", "data"];
export const PULL_PLUGIN_FILES = [
  ".obsidian/plugins/hasib-site/main.js",
  ".obsidian/plugins/hasib-site/styles.css",
  ".obsidian/plugins/hasib-site/manifest.json",
  // The preview's copy of the site CSS: without it a phone preview keeps the
  // old styles after a design change (the novel chapter styles, say).
  ".obsidian/plugins/hasib-site/site.css",
  // Property types, so the phone's Properties panel reads Story/Tags/Draft
  // the same way as every other device instead of guessing per vault.
  ".obsidian/types.json",
];

/** Is this repo path inside the pull scope? */
export function inPullScope(path: string): boolean {
  return PULL_PLUGIN_FILES.includes(path) || PULL_DIRS.some(d => path.startsWith(d + "/"));
}

export interface PullFile {
  path: string;
  /** The blob SHA on GitHub, to download by. */
  sha: string;
  kind: "new" | "changed";
}

export interface PullPlan {
  /** Files to download: new here, or different from the copy here. */
  download: PullFile[];
  /**
   * Files in scope here that GitHub doesn't have. These may be deletions made
   * on another device — or a brand-new draft that was never pushed. The UI
   * must ask before deleting; never delete these silently.
   */
  remove: string[];
  /** Files already identical on both sides. */
  unchanged: string[];
}

/**
 * What "Reset to GitHub" may touch: the whole repo, except the things that
 * must survive a reset — git's own folder, Obsidian's settings and workspace
 * (the plugin's three files are the exception, so it updates too; its
 * data.json with the token and settings is never touched), and build output
 * (regenerable, and far too much to scan on a phone). Everything else that
 * GitHub doesn't have is deleted, and everything changed is overwritten:
 * that is the point of a reset.
 */
export const RESET_SKIP_DIRS = ["output", "cache", "node_modules", "bin", "obj", ".og-cache", ".img-cache"];

/** Is this repo path inside the reset scope? */
/** Where pull/reset put copies of local files before overwriting/deleting. */
export const BACKUP_DIR = ".hasib-site-backup";

export function inResetScope(path: string): boolean {
  if (PULL_PLUGIN_FILES.includes(path)) return true;
  const parts = path.split("/");
  const top = parts[0];
  if (top === ".git" || top === ".obsidian" || top === ".trash" || top === BACKUP_DIR) return false;
  // Build output is skipped at any depth, not just the top.
  if (parts.some(part => RESET_SKIP_DIRS.includes(part))) return false;
  return true;
}

/** What a pull has to do, within the pull scope only (both sides filtered). */
export function planPull(local: LocalFile[], remote: RemoteEntry[]): PullPlan {
  return planDownload(local, remote, inPullScope);
}

/** What a reset has to do: the whole repo in reset scope, deletions included. */
export function planReset(local: LocalFile[], remote: RemoteEntry[]): PullPlan {
  return planDownload(local, remote, inResetScope);
}

function planDownload(local: LocalFile[], remote: RemoteEntry[], inScope: (path: string) => boolean): PullPlan {
  const remoteBlobs = new Map(
    remote.filter(e => e.type === "blob" && inScope(e.path)).map(e => [e.path, e.sha]));
  const localBlobs = new Map(
    local.filter(f => inScope(f.path)).map(f => [f.path, f.sha]));
  const plan: PullPlan = { download: [], remove: [], unchanged: [] };
  for (const [path, sha] of [...remoteBlobs].sort(([a], [b]) => a.localeCompare(b))) {
    const here = localBlobs.get(path);
    if (here === sha) plan.unchanged.push(path);
    else plan.download.push({ path, sha, kind: here === undefined ? "new" : "changed" });
  }
  for (const path of localBlobs.keys()) {
    if (!remoteBlobs.has(path)) plan.remove.push(path);
  }
  plan.remove.sort();
  return plan;
}

/** The bytes git hashes for a blob: "blob <length>\0" then the file itself. */
export function blobBytes(data: ArrayBuffer): Uint8Array {
  const head = new TextEncoder().encode(`blob ${data.byteLength}\0`);
  const out = new Uint8Array(head.length + data.byteLength);
  out.set(head);
  out.set(new Uint8Array(data), head.length);
  return out;
}

/** The blob SHA git would give these contents, so unchanged files aren't re-uploaded. */
export async function blobSha(data: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-1", blobBytes(data) as BufferSource);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
}

/** owner/name, as the settings hold it; null when it isn't that shape. */
export function parseRepo(repo: string): { owner: string; name: string } | null {
  const m = /^([\w.-]+)\/([\w.-]+)$/.exec(repo.trim().replace(/\.git$/, ""));
  return m ? { owner: m[1], name: m[2] } : null;
}

/** Remove the Draft line from a post's front matter, wherever it sits in
 *  the block (first line, quoted key, extra spaces). Null when there is
 *  no recognisable front-matter block or no Draft line in it. */
export function stripDraft(text: string): string | null {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!m) return null;
  const inner = m[1].replace(/^\s*"?Draft"?\s*:[^\n]*\r?\n?/m, "");
  if (inner === m[1]) return null;
  const body = inner.replace(/\r?\n$/, "");
  return text.slice(0, m.index) + "---\n" + (body ? body + "\n" : "") + text.slice(m.index + m[0].length - 3);
}
