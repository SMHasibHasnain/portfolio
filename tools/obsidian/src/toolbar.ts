// A writing toolbar at the bottom of a post on the phone: heading, bold, link and
// friends as taps, so Markdown symbols don't have to be typed. It only shows while
// typing — editor focused, or the keyboard up where the WebView reports it — and
// hides again when focus leaves or the keyboard closes, so reading a post is clean.
// Where the keyboard reports its height (visualViewport, or the CSS keyboard inset)
// it rides up above the keyboard, and where it doesn't — some Android WebViews
// overlay the keyboard without resizing anything — it stays at the pane's bottom
// and the keyboard may cover it while typing.
import { Editor, MarkdownView, setIcon } from "obsidian";
import { chaptersOf, isPrologue } from "./chapters";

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

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
export const bnDigits = (n: number) => String(n).replace(/\d/g, d => BN_DIGITS[Number(d)]);

/** The next chapter number: after the highest chapter-N id in use. */
export function nextChapter(editor: Editor): number {
  // Fence-aware, like check/dashboard: a chapter mentioned in prose or
  // code doesn't renumber the novel. The prologue isn't numbered.
  const chapters = chaptersOf(editor.getValue());
  const ids = chapters.map(c => /^chapter-(\d+)$/.exec(c.id)?.[1]).filter(Boolean).map(Number);
  if (ids.length) return Math.max(...ids) + 1;
  return chapters.filter(c => !isPrologue(c.title)).length + 1;
}

/** A novel chapter heading, numbered; the id is generated, never typed. */
export function chapterText(editor: Editor, lang: "en" | "bn"): { text: string; cursor: number } {
  const n = nextChapter(editor);
  const head = lang === "bn" ? `## অধ্যায় ${bnDigits(n)} — ` : `## Chapter ${n} — `;
  return { text: `${head}\n\n`, cursor: head.length };
}

function addChapter(editor: Editor) {
  const lang = /[\u0980-\u09FF]/.test(editor.getValue()) ? "bn" : "en";
  const { text, cursor } = chapterText(editor, lang as "en" | "bn");
  const at = editor.getCursor("from");
  const lineStart = editor.getLine(at.line).slice(0, at.ch).trim() === "";
  const insert = (lineStart ? "" : "\n\n") + text;
  editor.replaceRange(insert, at, editor.getCursor("to"));
  editor.setCursor({ line: at.line + (lineStart ? 0 : 2), ch: cursor });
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
  { icon: "book-open", label: "Add a chapter (novel)", run: e => addChapter(e) },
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
    // A tap fires; a swipe scrolls the bar. Pointer events can't tell them apart
    // here: with touch-action: pan-x, Android Chrome claims the gesture for
    // scrolling almost immediately and sends pointercancel instead of pointerup,
    // and a 10px movement limit is smaller than ordinary finger roll — so real
    // taps never fired. Touch events are reliable instead: touchstart stays
    // passive (never cancelled, so the bar still scrolls), and on touchend a
    // generous 24px limit plus an unchanged scrollLeft means it was a tap, not
    // a swipe. preventDefault on that touchend stops the synthetic click and
    // the focus steal, so the editor keeps its selection and the keyboard.
    // Mouse and keyboard use the native click, deduped against the touch fire.
    let touch: { id: number; x: number; y: number; scroll: number } | null = null;
    let firedAt = 0;
    const fire = () => { firedAt = Date.now(); b.run(view.editor, actions); };
    btn.addEventListener("touchstart", e => {
      const t = e.changedTouches[0];
      touch = { id: t.identifier, x: t.clientX, y: t.clientY, scroll: bar.scrollLeft };
      btn.addClass("is-down");
    }, { passive: true });
    btn.addEventListener("touchmove", e => {
      const t = e.changedTouches[0];
      if (touch && Math.hypot(t.clientX - touch.x, t.clientY - touch.y) > 24) btn.removeClass("is-down");
    }, { passive: true });
    btn.addEventListener("touchend", e => {
      const t = e.changedTouches[0];
      btn.removeClass("is-down");
      if (!touch || t.identifier !== touch.id) { touch = null; return; }
      const tap = Math.hypot(t.clientX - touch.x, t.clientY - touch.y) <= 24
        && Math.abs(bar.scrollLeft - touch.scroll) <= 4;
      touch = null;
      if (tap) { e.preventDefault(); fire(); }
    });
    btn.addEventListener("touchcancel", () => { touch = null; btn.removeClass("is-down"); });
    btn.addEventListener("mousedown", e => e.preventDefault()); // keep editor focus
    btn.addEventListener("click", () => { if (Date.now() - firedAt > 700) fire(); });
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
