// Where a deletion cuts: the exact span of text that goes when a block,
// photo or moment is deleted from its form. Pure and testable —
// deleteform.ts holds the confirm modal; this only finds the span.
//
// A shortcode standing alone on its lines takes its lines and the blank
// lines after it, so the neighbours stay one blank line apart. The last
// piece in the post takes the blank lines before it instead, so the post
// doesn't end in a gap. An inline shortcode (keys in a sentence) is cut
// out exactly, nothing around it touched.

export interface Span { from: number; to: number }

/** Widen a shortcode's span to whole lines plus the blank lines that
 *  separate it from what follows (or precede it, at the end of the post). */
export function tidySpan(text: string, span: Span): Span {
  const lineStart = text.lastIndexOf("\n", span.from - 1) + 1;
  if (text.slice(lineStart, span.from).trim()) return span; // words before it: inline
  const nl = text.indexOf("\n", span.to);
  const lineEnd = nl < 0 ? text.length : nl;
  if (text.slice(span.to, lineEnd).trim()) return span; // words after it: inline

  let from = lineStart;
  let to = nl < 0 ? text.length : nl + 1;
  // Blank lines after it go too; the piece before keeps its own separation.
  while (to < text.length) {
    const end = text.indexOf("\n", to);
    const line = text.slice(to, end < 0 ? text.length : end);
    if (line.trim()) break;
    to = end < 0 ? text.length : end + 1;
  }
  if (to >= text.length) {
    // Nothing follows: take the blank lines before it instead, so the post
    // ends with the previous piece, not a gap. Front matter (---) is not
    // blank, so this never eats into it.
    while (from > 0) {
      const prevEnd = from - 1; // the \n ending the previous line
      const prevStart = text.lastIndexOf("\n", prevEnd - 1) + 1;
      if (text.slice(prevStart, prevEnd).trim()) break;
      from = prevStart;
    }
    to = text.length;
  }
  return { from, to };
}

/** Is this photo file named anywhere in the text outside the span being
 *  deleted? Front matter counts (CoverPhoto, PilePhotos), so the whole
 *  file text is passed, not just the body. */
export function referencedOutside(text: string, name: string, span: Span): boolean {
  if (!name) return false;
  return text.slice(0, span.from).includes(name) || text.slice(span.to).includes(name);
}
