// Checks for src/githubsync.ts (publish planning + blob SHA), run with: npm test
import assert from "node:assert";
import { createHash } from "node:crypto";
import { blobBytes, blobSha, parseRepo, planPublish } from "../src/githubsync.ts";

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

console.log("githubsync: publish plan, blob SHA and repo parsing check out.");
