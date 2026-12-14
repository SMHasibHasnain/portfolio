// A writing toolbar at the bottom of a post on the phone: heading, bold, link and
// friends as taps, so Markdown symbols don't have to be typed. It only shows while
// typing — editor focused, or the keyboard up where the WebView reports it — and
// hides again when focus leaves or the keyboard closes, so reading a post is clean.
// Where the keyboard reports its height (visualViewport, or the CSS keyboard inset)
// it rides up above the keyboard, and where it doesn't — some Android WebViews
// overlay the keyboard without resizing anything — it stays at the pane's bottom
// and the keyboard may cover it while typing.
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
  const bar = view.containerEl.createDiv("hs-toolbar is-hidden");
  // Shown only while typing. Signals, weakest to strongest: editor focus, a tap
  // in the editor (focus may already be there after the keyboard was dismissed),
  // and the visualViewport shrinking under the keyboard where that is reported.
  let typing = false, covered = 0, keyboardUp = false;
  const paint = () => {
    bar.toggleClass("is-hidden", !typing);
    bar.style.transform = `translateY(calc(${typing ? "0%" : "110%"} - ${covered}px))`;
  };
  const setTyping = (on: boolean) => { if (typing !== on) { typing = on; paint(); } };

  for (const b of BUTTONS) {
    const btn = bar.createEl("button", { cls: "hs-toolbar-btn", attr: { type: "button", "aria-label": b.label, title: b.label } });
    setIcon(btn, b.icon);
    // A tap fires; a swipe scrolls the bar. Act on pointerup, only if the finger
    // stayed put — and preventDefault on pointerdown so the editor keeps its
    // focus and selection (touch-action: pan-x in the CSS lets the bar scroll).
    let down: { id: number; x: number; y: number } | null = null;
    btn.addEventListener("pointerdown", e => {
      e.preventDefault();
      down = { id: e.pointerId, x: e.clientX, y: e.clientY };
      btn.addClass("is-down");
    });
    btn.addEventListener("pointermove", e => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) { down = null; btn.removeClass("is-down"); }
    });
    const end = (fire: boolean) => (e: PointerEvent) => {
      const tap = fire && down?.id === e.pointerId;
      down = null;
      btn.removeClass("is-down");
      if (tap) b.run(view.editor, actions);
    };
    btn.addEventListener("pointerup", end(true));
    btn.addEventListener("pointercancel", end(false));
    btn.addEventListener("click", e => e.preventDefault());
  }
  view.contentEl.addClass("hs-has-toolbar");

  const onFocusIn = () => setTyping(true);
  const onFocusOut = (e: FocusEvent) => {
    const to = e.relatedTarget as Node | null;
    if (!to || (!view.contentEl.contains(to) && !bar.contains(to))) setTyping(false);
  };
  // A tap (not a scroll swipe) in the editor means typing, even when the editor
  // never lost focus — e.g. the keyboard was dismissed with the back button.
  let tapAt: { x: number; y: number } | null = null;
  const onDown = (e: PointerEvent) => { tapAt = { x: e.clientX, y: e.clientY }; };
  const onUp = (e: PointerEvent) => {
    if (tapAt && Math.hypot(e.clientX - tapAt.x, e.clientY - tapAt.y) <= 10) setTyping(true);
    tapAt = null;
  };
  view.contentEl.addEventListener("focusin", onFocusIn);
  view.contentEl.addEventListener("focusout", onFocusOut);
  view.contentEl.addEventListener("pointerdown", onDown);
  view.contentEl.addEventListener("pointerup", onUp);
  if (view.contentEl.contains(document.activeElement)) setTyping(true);

  // Ride above the keyboard when the WebView reports it shrinking the visible
  // area; the shrink coming and going is also the keyboard opening and closing.
  const vv = window.visualViewport;
  const lift = () => {
    if (!vv) return;
    const now = window.innerHeight - vv.height - vv.offsetTop;
    covered = now > 40 ? now : 0;
    if (covered && view.contentEl.contains(document.activeElement)) { keyboardUp = true; typing = true; }
    else if (!covered && keyboardUp) { keyboardUp = false; typing = false; }
    paint();
  };
  vv?.addEventListener("resize", lift);
  vv?.addEventListener("scroll", lift);
  paint();
  (bar as HTMLElement & { hsCleanup?: () => void }).hsCleanup = () => {
    vv?.removeEventListener("resize", lift);
    vv?.removeEventListener("scroll", lift);
    view.contentEl.removeEventListener("focusin", onFocusIn);
    view.contentEl.removeEventListener("focusout", onFocusOut);
    view.contentEl.removeEventListener("pointerdown", onDown);
    view.contentEl.removeEventListener("pointerup", onUp);
    view.contentEl.removeClass("hs-has-toolbar");
  };
  return bar;
}

export function detachToolbar(bar: HTMLElement) {
  (bar as HTMLElement & { hsCleanup?: () => void }).hsCleanup?.();
  bar.remove();
}
