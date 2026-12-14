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
