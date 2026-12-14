// Smart paste: what a pasted thing becomes in a post. Pure and testable — main.ts
// decides whether to use it (a post file, not inside a shortcode or a code fence),
// this only looks at the pasted text and the selection it would replace.
// The returned text carries CURSOR where the cursor should end up.
/** Where the cursor goes (catalog.ts CURSOR; kept local so this file stays testable alone). */
const CURSOR = "‸";

export interface SmartPaste {
  text: string;
  /** True for a plain markdown link over a selection: replace the selection in place,
   *  don't set it apart as a block. */
  inline?: boolean;
}

const q = (s: string) => `"${s.replace(/"/g, "”")}"`;

/** The pasted text trimmed, if it is exactly one http(s) URL and nothing else. */
function oneUrl(pasted: string): URL | null {
  const t = pasted.trim();
  if (!t || /\s/.test(t)) return null;
  let u: URL;
  try { u = new URL(t); } catch { return null; }
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  if (!u.hostname.includes(".") && u.hostname !== "localhost") return null;
  return u;
}

const host = (u: URL) => u.hostname.toLowerCase().replace(/^www\./, "");

/** Seconds from a YouTube t=/start= value: "42", "42s", "1m30s", "1h2m3s". */
function startSeconds(v: string | null): number {
  if (!v) return 0;
  if (/^\d+$/.test(v)) return parseInt(v);
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(v);
  return m ? (+(m[1] ?? 0)) * 3600 + (+(m[2] ?? 0)) * 60 + (+(m[3] ?? 0)) : 0;
}

function youtube(u: URL): SmartPaste | null {
  const h = host(u);
  if (!["youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com", "youtu.be"].includes(h)) return null;
  let id = "";
  if (h === "youtu.be") id = u.pathname.split("/")[1] ?? "";
  else if (u.pathname === "/watch") id = u.searchParams.get("v") ?? "";
  else id = /^\/(?:shorts|live|embed|v)\/([\w-]+)/.exec(u.pathname)?.[1] ?? "";
  if (!/^[\w-]{11}$/.test(id)) return null; // a channel, a playlist…: a link card instead
  const start = startSeconds(u.searchParams.get("t") ?? u.searchParams.get("start"));
  return { text: `<?! yt ${id} title="${CURSOR}"${start ? ` start=${start}` : ""} /?>` };
}

function spotify(u: URL): SmartPaste | null {
  if (host(u) !== "open.spotify.com") return null;
  const m = /^\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show)\/(\w+)/.exec(u.pathname);
  if (!m) return null;
  return { text: `<?! spotify https://open.spotify.com/${m[1]}/${m[2]} title="${CURSOR}" artist="" /?>` };
}

/** A map from coordinates, when they are plainly coordinates and nothing else. */
function coordinates(text: string): SmartPaste | null {
  const m = /^(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)$/.exec(text.trim());
  if (!m) return null;
  const lat = parseFloat(m[1]), lon = parseFloat(m[2]);
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  return { text: `<?! map lat=${m[1]} lon=${m[2]} zoom=13 title="${CURSOR}" /?>` };
}

function maps(u: URL): SmartPaste | null {
  const h = host(u);
  const google = /(^|\.)google\.[a-z.]+$/.test(h) || h === "maps.google.com";
  if (!(google && u.pathname.startsWith("/maps")) && h !== "maps.app.goo.gl" && !(h === "goo.gl" && u.pathname.startsWith("/maps"))) return null;
  // Coordinates in the path: /maps/@21.92,92.33,13z or /maps/place/Name/@21.92,92.33,15z
  const at = /@(-?\d+\.\d+),(-?\d+\.\d+)(?:,(\d+(?:\.\d+)?)z)?/.exec(u.pathname);
  if (at) return { text: `<?! map lat=${at[1]} lon=${at[2]} zoom=${at[3] ? Math.round(parseFloat(at[3])) : 13} title="${CURSOR}" /?>` };
  const place = /^\/maps\/place\/([^/@]+)/.exec(u.pathname)?.[1];
  const query = u.searchParams.get("q") ?? u.searchParams.get("query") ?? (place ? decodeURIComponent(place.replace(/\+/g, " ")) : null);
  if (query && !/^-?\d+\.\d+,-?\d+\.\d+$/.test(query)) return { text: `<?! map q=${q(query)} title="${CURSOR}" /?>` };
  if (query) return coordinates(query);
  return null; // a short link with nothing readable in it: a link card instead
}

function codepen(u: URL): SmartPaste | null {
  if (host(u) !== "codepen.io") return null;
  const m = /^\/([\w-]+)\/(?:pen|details|full|debug)\/(\w+)/.exec(u.pathname);
  if (!m) return null;
  return { text: `<?! pen user=${q(m[1])} id=${q(m[2])} title="${CURSOR}" /?>` };
}

function figma(u: URL): SmartPaste | null {
  if (host(u) !== "figma.com") return null;
  if (!/^\/(file|design|proto|board|slides)\//.test(u.pathname)) return null;
  return { text: `<?! figma ${u.href} title="${CURSOR}" /?>` };
}

function linkcard(u: URL): SmartPaste {
  return { text: `<?! linkcard ${u.href} title="${CURSOR}" site=${q(host(u))} ?>\n\n<?!/ linkcard ?>` };
}

/** Terminal output or a stack trace, only when it plainly is one. */
function terminalOrError(pasted: string): SmartPaste | null {
  const text = pasted.replace(/\r\n?/g, "\n").trim();
  const lines = text.split("\n");
  if (lines.length < 2) return null;
  if (/^(```|~~~)/.test(text) || text.includes("<?!")) return null; // already fenced, or a block
  const nonEmpty = lines.filter(l => l.trim());
  // A stack trace: an exception line and frames under it, or a Python traceback.
  const frames = nonEmpty.filter(l => /^\s+at [\w.$<>]+\s*\(/.test(l) || /^\s*File "[^"]+", line \d+/.test(l)).length;
  const exception = nonEmpty.some(l => /^[\w.]+(Exception|Error)(:| )/.test(l.trim()) || /^Traceback \(most recent call last\):/.test(l.trim()));
  if (exception && frames >= 2) {
    return { text: `<?! error ?>\n${text}\n\n@ the fix\n${CURSOR}\n<?!/ error ?>` };
  }
  // Commands and their output: $ lines (or a PowerShell prompt), at least two of them,
  // or one command with output under it. # lines alone are headings/comments: not enough.
  const commands = nonEmpty.filter(l => /^\s*\$\s+\S/.test(l) || /^PS [A-Z]:\\[^>]*>\s+\S/.test(l)).length;
  const markdown = nonEmpty.filter(l => /^#{1,6}\s/.test(l) || /^[-*+]\s/.test(l)).length;
  if (markdown > commands) return null;
  if (commands >= 2 || (commands === 1 && nonEmpty.length >= 3)) {
    return { text: `<?! terminal title="${CURSOR}" ?>\n${text}\n<?!/ terminal ?>` };
  }
  return null;
}

/**
 * What this paste becomes, or null to paste it as it is.
 * `selection` is the text the paste would replace.
 */
export function smartPaste(pasted: string, selection = ""): SmartPaste | null {
  if (!pasted.trim() || pasted.includes("<?!")) return null;
  const u = oneUrl(pasted);
  if (u) {
    // Pasting a link over words makes those words the link, as everywhere else.
    const words = selection.trim();
    if (words && !words.includes("\n")) {
      return { text: `[${words.replace(/([[\]])/g, "\\$1")}](${u.href})`, inline: true };
    }
    if (selection) return null; // a multi-line selection: don't guess
    return youtube(u) ?? spotify(u) ?? maps(u) ?? codepen(u) ?? figma(u) ?? linkcard(u);
  }
  if (selection) return null; // replacing words with a block would lose them
  return coordinates(pasted) ?? terminalOrError(pasted);
}
