// Checks for src/githubsync.ts (publish planning + blob SHA), run with: npm test
import assert from "node:assert";
import { createHash } from "node:crypto";
import { blobBytes, blobSha, inPullScope, inResetScope, parseRepo, planPublish, planPull, planReset } from "../src/githubsync.ts";

const remote = [
  { path: "input/tech/my-post.md", type: "blob", sha: "aaa" },
  { path: "photos/my-post/kept.jpg", type: "blob", sha: "bbb" },
  { path: "photos/my-post/changed.jpg", type: "blob", sha: "ccc" },
  { path: "photos/my-post/deleted.jpg", type: "blob", sha: "ddd" },
  { path: "photos/my-post/nested/inner.jpg", type: "blob", sha: "eee" },
  { path: "photos/other-post/theirs.jpg", type: "blob", sha: "fff" },
  { path: "src/Program.cs", type: "blob", sha: "111" },
  { path: "photos/my-post", type: "tree", sha: "222" },
];
const local = [
  { path: "input/tech/my-post.md", sha: "aaa" },          // identical
  { path: "photos/my-post/kept.jpg", sha: "bbb" },        // identical
  { path: "photos/my-post/changed.jpg", sha: "999" },     // changed
  { path: "photos/my-post/new.jpg", sha: "888" },         // new
];
const plan = planPublish(local, remote, "photos/my-post");
assert.deepEqual(plan.upload.map(f => f.path), ["photos/my-post/changed.jpg", "photos/my-post/new.jpg"]);
assert.deepEqual(plan.unchanged, ["input/tech/my-post.md", "photos/my-post/kept.jpg"]);
// Only the vanished photo directly in the folder is deleted: not the nested
// file, not another post's photo, not the tree entry itself.
assert.deepEqual(plan.remove, ["photos/my-post/deleted.jpg"]);

// Nothing local changed and nothing vanished: an empty plan.
const quiet = planPublish(local.slice(0, 2), remote.slice(0, 2), "photos/my-post");
assert.deepEqual([quiet.upload.length, quiet.remove.length], [0, 0]);

// A brand-new post: everything uploads, nothing is removed.
const fresh = planPublish(local, [], "photos/my-post");
assert.equal(fresh.upload.length, local.length);
assert.equal(fresh.remove.length, 0);

// Blob SHA matches git's own hashing ("blob <len>\0" + contents).
const data = new TextEncoder().encode("hello hasib\n").buffer;
assert.equal(Buffer.from(blobBytes(data)).toString("latin1"), "blob 12\0hello hasib\n");
assert.equal(await blobSha(data), createHash("sha1").update(blobBytes(data)).digest("hex"));
// The well-known empty-blob SHA.
assert.equal(await blobSha(new ArrayBuffer(0)), "e69de29bb2d1d6434b8b29ae775ad8c2e48c5391");

assert.deepEqual(parseRepo("SMHasibHasnain/portfolio"), { owner: "SMHasibHasnain", name: "portfolio" });
assert.deepEqual(parseRepo(" SMHasibHasnain/portfolio.git "), { owner: "SMHasibHasnain", name: "portfolio" });
assert.equal(parseRepo("portfolio"), null);
assert.equal(parseRepo("https://github.com/SMHasibHasnain/portfolio"), null);
assert.equal(parseRepo(""), null);


// Pull scope: writing folders + the plugin, never site code or tools.
for (const path of ["input/tech/a.md", "input/css/blocks.css", "photos/a/b.jpg", "data/topics.yml",
  ".obsidian/plugins/hasib-site/main.js", ".obsidian/plugins/hasib-site/styles.css",
  ".obsidian/plugins/hasib-site/manifest.json",
  ".obsidian/plugins/hasib-site/site.css", ".obsidian/types.json"]) assert.equal(inPullScope(path), true, path);
for (const path of ["src/Program.cs", "tools/obsidian/src/main.ts", "output/index.html",
  ".obsidian/plugins/hasib-site/data.json",
  ".obsidian/app.json", "input", "photos2/x.jpg", "BLOCKS.md"]) assert.equal(inPullScope(path), false, path);

// Pull plan: new, changed, unchanged, local-only (kept unless asked), out of scope ignored.
const pullRemote = [
  { path: "input/tech/same.md", type: "blob", sha: "aaa" },
  { path: "input/tech/changed.md", type: "blob", sha: "bbb" },
  { path: "input/tech/new-post.md", type: "blob", sha: "ccc" },
  { path: "photos/new-post/cover.jpg", type: "blob", sha: "ddd" },
  { path: ".obsidian/plugins/hasib-site/main.js", type: "blob", sha: "eee" },
  { path: "src/Program.cs", type: "blob", sha: "fff" },        // out of scope
  { path: "input/tech", type: "tree", sha: "111" },
];
const pullLocal = [
  { path: "input/tech/same.md", sha: "aaa" },
  { path: "input/tech/changed.md", sha: "999" },
  { path: "input/tech/never-pushed-draft.md", sha: "888" },    // local only
  { path: ".obsidian/plugins/hasib-site/main.js", sha: "777" }, // plugin update
  { path: "src/Program.cs", sha: "666" },                       // out of scope
];
const pull = planPull(pullLocal, pullRemote);
assert.deepEqual(pull.download, [
  { path: ".obsidian/plugins/hasib-site/main.js", sha: "eee", kind: "changed" },
  { path: "input/tech/changed.md", sha: "bbb", kind: "changed" },
  { path: "input/tech/new-post.md", sha: "ccc", kind: "new" },
  { path: "photos/new-post/cover.jpg", sha: "ddd", kind: "new" },
]);
assert.deepEqual(pull.remove, ["input/tech/never-pushed-draft.md"]);
assert.deepEqual(pull.unchanged, ["input/tech/same.md"]);

// Up to date, and an empty device (first pull brings everything in scope).
const quietPull = planPull(pullLocal.slice(0, 1), pullRemote.slice(0, 1));
assert.deepEqual([quietPull.download.length, quietPull.remove.length], [0, 0]);
const firstPull = planPull([], pullRemote);
assert.equal(firstPull.download.length, 5);
assert.ok(firstPull.download.every(f => f.kind === "new"));
assert.equal(firstPull.remove.length, 0);

// Reset scope: the whole repo, minus git, Obsidian's own folders (plugin
// files excepted), the token file, and build output.
for (const path of ["src/Program.cs", "tools/obsidian/src/main.ts", "BLOCKS.md", "input/tech/a.md",
  "photos/a/b.jpg", ".github/workflows/deploy.yml",
  ".obsidian/plugins/hasib-site/main.js", ".obsidian/plugins/hasib-site/styles.css",
  ".obsidian/plugins/hasib-site/manifest.json",
  ".obsidian/plugins/hasib-site/site.css", ".obsidian/types.json"]) assert.equal(inResetScope(path), true, path);
for (const path of [".git/config", ".git/refs/heads/master", ".obsidian/app.json",
  ".obsidian/workspace.json", ".obsidian/community-plugins.json",
  ".obsidian/plugins/hasib-site/data.json",
  ".obsidian/plugins/obsidian-git/data.json", "output/index.html", "cache/x.json",
  "node_modules/pkg/index.js", "bin/Debug/app.dll", "obj/project.assets.json",
  ".og-cache/card.png", ".img-cache/photo.jpg"]) assert.equal(inResetScope(path), false, path);

// Reset plan: code and tools reset too, local-only files anywhere are
// deleted, protected paths on either side are ignored entirely.
const resetRemote = [
  { path: "src/Program.cs", type: "blob", sha: "aaa" },
  { path: "input/tech/changed.md", type: "blob", sha: "bbb" },
  { path: "tools/obsidian/src/new.ts", type: "blob", sha: "ccc" },
  { path: ".obsidian/app.json", type: "blob", sha: "ddd" },       // protected
  { path: ".obsidian/plugins/hasib-site/main.js", type: "blob", sha: "eee" },
];
const resetLocal = [
  { path: "src/Program.cs", sha: "aaa" },                          // identical
  { path: "input/tech/changed.md", sha: "999" },                   // changed here
  { path: "altu-faltu.txt", sha: "888" },                          // local only
  { path: "src/experiment.cs", sha: "777" },                       // local only, in code
  { path: ".obsidian/plugins/hasib-site/data.json", sha: "666" },  // token: never deleted
  { path: ".obsidian/workspace.json", sha: "555" },                // workspace: never deleted
  { path: "output/index.html", sha: "444" },                       // build output: skipped
  { path: ".obsidian/plugins/hasib-site/main.js", sha: "333" },    // plugin resets
];
const reset = planReset(resetLocal, resetRemote);
assert.deepEqual(reset.download, [
  { path: ".obsidian/plugins/hasib-site/main.js", sha: "eee", kind: "changed" },
  { path: "input/tech/changed.md", sha: "bbb", kind: "changed" },
  { path: "tools/obsidian/src/new.ts", sha: "ccc", kind: "new" },
]);
assert.deepEqual(reset.remove, ["altu-faltu.txt", "src/experiment.cs"]);
assert.deepEqual(reset.unchanged, ["src/Program.cs"]);

console.log("githubsync: publish/pull/reset plans, scopes, blob SHA and repo parsing check out.");
