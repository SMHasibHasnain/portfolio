// A writing toolbar at the bottom of a post on the phone: heading, bold, link and
// friends as taps, so Markdown symbols don't have to be typed. It sits at the bottom
// of the editor pane; where the keyboard reports its height (visualViewport, or the
// CSS keyboard inset) it rides up above the keyboard, and where it doesn't — some
// Android WebViews overlay the keyboard without resizing anything — it stays at the
// pane's bottom and the keyboard may cover it while typing.
import { Editor, MarkdownView, setIcon } from "obsidian";

export interface ToolbarActions {
  photo: (editor: Editor) => void;
  block: (editor: Editor) => void;
  divider: (editor: Editor) => void;
}

/** Wrap the selection in a marker, or unwrap it if it's already wrapped. */
function wrap(editor: Editor, marker: string) {
  const from = editor.getCursor("from"), to = editor.getCursor("to");
  const sel = editor.getSelection();
  const before = editor.getRange({ line: from.line, ch: Math.max(0, from.ch - marker.length) }, from);
  const after = editor.getRange(to, { line: to.line, ch: to.ch + marker.length });
  if (sel && before === marker && after === marker) {
    editor.replaceRange(sel, { line: from.line, ch: from.ch - marker.length }, { line: to.line, ch: to.ch + marker.length });
    editor.setSelection({ line: from.line, ch: from.ch - marker.length }, { line: to.line, ch: to.ch - marker.length });
  } else if (sel.startsWith(marker) && sel.endsWith(marker) && sel.length > marker.length * 2) {
    const inner = sel.slice(marker.length, -marker.length);
    editor.replaceSelection(inner);
    editor.setSelection(from, { line: from.line, ch: from.ch + inner.length });
  } else {
    editor.replaceSelection(marker + sel + marker);
    editor.setSelection({ line: from.line, ch: from.ch + marker.length },
      sel ? { line: to.line, ch: to.ch + marker.length } : { line: from.line, ch: from.ch + marker.length });
  }
  editor.focus();
}

/** The lines the selection touches (or just the cursor's line). */
function lines(editor: Editor): [number, number] {
  return [editor.getCursor("from").line, editor.getCursor("to").line];
}

/** Put a prefix on the touched lines, or take it off if they all have it. */
function prefix(editor: Editor, mark: string) {
  const [a, b] = lines(editor);
  const all = Array.from({ length: b - a + 1 }, (_, i) => editor.getLine(a + i));
  const has = all.filter(l => l.trim()).every(l => l.startsWith(mark));
  all.forEach((l, i) => {
    if (!l.trim() && b > a) return;
    editor.setLine(a + i, has ? l.slice(mark.length) : mark + l);
  });
  editor.focus();
}

/** Heading on the cursor's line: none → ## → ### → none. */
function heading(editor: Editor) {
  const line = editor.getCursor().line;
  const text = editor.getLine(line);
  const m = /^(#{1,6}) /.exec(text);
  const next = !m ? "## " : m[1].length < 3 ? "#".repeat(m[1].length + 1) + " " : "";
  editor.setLine(line, next + text.slice(m ? m[0].length : 0));
  editor.focus();
}

function link(editor: Editor) {
  const sel = editor.getSelection();
  const from = editor.getCursor("from");
  if (/^https?:\/\//.test(sel.trim())) {
    editor.replaceSelection(`[](${sel.trim()})`);
    editor.setCursor({ line: from.line, ch: from.ch + 1 });
  } else {
    editor.replaceSelection(`[${sel}]()`);
    editor.setCursor({ line: from.line, ch: from.ch + sel.length + 3 });
  }
  editor.focus();
}

const BUTTONS: { icon: string; label: string; run: (e: Editor, a: ToolbarActions) => void }[] = [
  { icon: "heading-2", label: "Heading (tap again for smaller, again for none)", run: e => heading(e) },
  { icon: "bold", label: "Bold", run: e => wrap(e, "**") },
  { icon: "italic", label: "Italic", run: e => wrap(e, "*") },
  { icon: "link", label: "Link", run: e => link(e) },
  { icon: "quote", label: "Quote", run: e => prefix(e, "> ") },
  { icon: "list", label: "List", run: e => prefix(e, "- ") },
  { icon: "minus", label: "Divider line", run: (e, a) => a.divider(e) },
  { icon: "blocks", label: "Add a block", run: (e, a) => a.block(e) },
  { icon: "image-plus", label: "Add photos", run: (e, a) => a.photo(e) },
];

/** Attach the toolbar to a post's view; returns the element (remove it to detach). */
export function attachToolbar(view: MarkdownView, actions: ToolbarActions): HTMLElement {
  const bar = view.containerEl.createDiv("hs-toolbar");
  for (const b of BUTTONS) {
    const btn = bar.createEl("button", { cls: "hs-toolbar-btn", attr: { type: "button", "aria-label": b.label, title: b.label } });
    setIcon(btn, b.icon);
    // Keep the editor's focus and selection (and the keyboard up): act on pointerdown.
    btn.addEventListener("pointerdown", e => { e.preventDefault(); b.run(view.editor, actions); });
  }
  view.contentEl.addClass("hs-has-toolbar");
  // Ride above the keyboard when the WebView reports it shrinking the visible area.
  const vv = window.visualViewport;
  const lift = () => {
    if (!vv) return;
    const covered = window.innerHeight - vv.height - vv.offsetTop;
    bar.style.transform = covered > 40 ? `translateY(${-covered}px)` : "";
  };
  vv?.addEventListener("resize", lift);
  vv?.addEventListener("scroll", lift);
  (bar as HTMLElement & { hsCleanup?: () => void }).hsCleanup = () => {
    vv?.removeEventListener("resize", lift);
    vv?.removeEventListener("scroll", lift);
    view.contentEl.removeClass("hs-has-toolbar");
  };
  return bar;
}

export function detachToolbar(bar: HTMLElement) {
  (bar as HTMLElement & { hsCleanup?: () => void }).hsCleanup?.();
  bar.remove();
}
