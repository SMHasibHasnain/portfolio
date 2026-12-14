// A tidy file list: of the site's repo, Obsidian shows only the folders a writer works in
// (posts and pages in input/, photos/, the guidebook in docs/). The rest (the C# code, the
// build's output, the CSS and templates Obsidian can't open) stays on disk and is just hidden.
import { App, TFile, TFolder } from "obsidian";

/** Files a writer opens in Obsidian. */
const USEFUL = /\.(md|jpe?g|png|webp|gif|pdf)$/i;
/** The top folders worth showing; every other one is hidden. */
const SHOWN_TOP = ["input", "photos", "docs"];
/** Inside those, folders that hold useful files but aren't for writing. */
const ALSO_HIDDEN = ["docs/guidebook/shots"];

/** The folders to hide: at the top, all but SHOWN_TOP; below, any with nothing useful in it. */
export function hiddenFolders(app: App, root: string): string[] {
  const base = root ? root + "/" : "";
  const useful = new Map<string, boolean>();
  const walk = (folder: TFolder): boolean => {
    let any = false;
    for (const c of folder.children) {
      if (c instanceof TFolder) any = walk(c) || any;
      else if (c instanceof TFile && USEFUL.test(c.name)) any = true;
    }
    useful.set(folder.path, any);
    return any;
  };
  const top = root ? app.vault.getAbstractFileByPath(root) : app.vault.getRoot();
  if (!(top instanceof TFolder)) return [];
  walk(top);
  const out: string[] = [];
  // Parents first, so a hidden folder's children need no rule of their own.
  for (const [path, any] of [...useful].sort((a, b) => a[0].length - b[0].length)) {
    if (path === top.path || path === "/") continue;
    const rel = path.slice(base.length);
    if (!rel || rel.startsWith(".")) continue;
    const first = rel.split("/")[0];
    // Only the outermost hidden folder needs a rule; its children go with it.
    const parentHidden = rel.includes("/") && out.some(p => path.startsWith(p + "/"));
    if (parentHidden) continue;
    if (!rel.includes("/") ? !SHOWN_TOP.includes(first) : !any || ALSO_HIDDEN.includes(rel)) out.push(path);
  }
  return out;
}

/** The style that hides them in the file list. */
export function hidingCss(paths: string[]): string {
  return paths.map(p => `.nav-folder:has(> .nav-folder-title[data-path="${p.replace(/["\\]/g, "\\$&")}"])`).join(",\n")
    + (paths.length ? " { display: none; }" : "");
}
