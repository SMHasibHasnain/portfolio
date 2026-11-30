using System.Text;
using Statiq.Common;

namespace Site.Blocks;

/// <summary>
/// &lt;?! endpoint GET /api/hostels/{id} 200 auth="Manager" ?&gt;
/// One line on what it does.
/// @ request
/// { "json": true }
/// @ response
/// { "id": 1 }
/// &lt;?!/ endpoint ?&gt;
/// </summary>
public sealed class EndpointShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string method = (a.Get("method", 0) ?? "GET").ToUpperInvariant();
        string path = a.Get("path", 1) ?? "/";
        string? status = a.Get("status", 2);
        var sections = Kit.Sections(content);
        string intro = sections.FirstOrDefault(s => s.Head is null)?.Body ?? "";
        string lang = a.Get("lang", "json");

        var sb = new StringBuilder($"<div class=\"blk blk-endpoint\"><div class=\"ep-head\"><span class=\"ep-method ep-method--{method.ToLowerInvariant()}\">{Kit.Esc(method)}</span><code class=\"ep-path\">{Kit.Esc(path)}</code>");
        if (a.Get("auth") is { } auth) sb.Append($"<span class=\"ep-auth\">{Kit.Icon("i-check")}{Kit.Esc(auth)}</span>");
        if (status is not null) sb.Append($"<span class=\"ep-status ep-status--{status[0]}xx\">{Kit.Esc(status)}</span>");
        sb.Append("</div>");
        if (intro.Length > 0) sb.Append($"<div class=\"ep-desc\">{Kit.Inline(intro)}</div>");
        foreach (var s in sections.Where(s => s.Head is not null))
        {
            sb.Append($"<div class=\"ep-part\"><span class=\"ep-label\">{Kit.Esc(s.Head)}</span>{Kit.Code(s.Body, lang)}</div>");
        }
        return sb.Append("</div>").ToString();
    }
}

/// <summary>
/// A raw HTTP request and its response, side by side on a wide screen.
/// &lt;?! http ?&gt; @ request ... @ response HTTP/1.1 201 Created ... &lt;?!/ http ?&gt;
/// </summary>
public sealed class HttpShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var parts = Kit.Sections(content).Where(s => s.Head is not null).ToList();
        var sb = new StringBuilder("<div class=\"blk blk-http\">");
        foreach (var s in parts)
        {
            string first = s.Body.Split('\n')[0];
            string cls = first.StartsWith("HTTP/") && first.Split(' ').ElementAtOrDefault(1) is { Length: 3 } code ? $" http-pane--{code[0]}xx" : "";
            sb.Append($"<div class=\"http-pane{cls}\"><span class=\"ep-label\">{Kit.Esc(s.Head)}</span>{Kit.Code(s.Body)}</div>");
        }
        return sb.Append("</div>").ToString();
    }
}

/// <summary>
/// &lt;?! tests passed=56 failed=0 skipped=1 time="4.2 s" title="ServiceHub.Tests" ?&gt;
/// + Booking_a_taken_slot_returns_409
/// - Refund_after_cancel   (a failure)
/// ~ Sms_is_sent           (skipped)
/// &lt;?!/ tests ?&gt;
/// Counts come from the arguments, or from the lines when the arguments leave them out.
/// </summary>
public sealed class TestsShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var lines = Kit.NonEmpty(content).Select(l => l.Trim()).Where(l => l.Length > 1 && "+-~".Contains(l[0])).ToList();
        int passed = (int)(a.Number("passed") ?? lines.Count(l => l[0] == '+'));
        int failed = (int)(a.Number("failed") ?? lines.Count(l => l[0] == '-'));
        int skipped = (int)(a.Number("skipped") ?? lines.Count(l => l[0] == '~'));
        bool green = failed == 0;

        var sb = new StringBuilder($"<div class=\"blk blk-tests {(green ? "is-pass" : "is-fail")}\">");
        sb.Append($"<div class=\"tests-head\"><span class=\"tests-title\">{Kit.Icon("i-flask")}{Kit.Esc(a.Get("title", 0) ?? "dotnet test")}</span>");
        if (a.Get("time") is { } time) sb.Append($"<span class=\"tests-time\">{Kit.Esc(time)}</span>");
        sb.Append("</div>");
        sb.Append($"<div class=\"tests-bar\" role=\"img\" aria-label=\"{passed} passed, {failed} failed, {skipped} skipped\">"
            + $"<i class=\"t-pass\" style=\"flex:{passed}\"></i><i class=\"t-fail\" style=\"flex:{failed}\"></i><i class=\"t-skip\" style=\"flex:{skipped}\"></i></div>");
        sb.Append($"<p class=\"tests-sum\"><b class=\"t-pass\">{passed} {Kit.T(doc, "passed", "পাস")}</b><b class=\"t-fail\">{failed} {Kit.T(doc, "failed", "ফেল")}</b>");
        if (skipped > 0) sb.Append($"<b class=\"t-skip\">{skipped} {Kit.T(doc, "skipped", "বাদ")}</b>");
        sb.Append($"<span>{Kit.Esc(green ? Kit.T(doc, "all green", "সব সবুজ") : Kit.T(doc, "needs work", "ঠিক করতে হবে"))}</span></p>");
        if (lines.Count > 0)
        {
            sb.Append("<ul class=\"tests-list\">");
            foreach (string l in lines)
            {
                string cls = l[0] switch { '+' => "t-pass", '-' => "t-fail", _ => "t-skip" };
                string mark = l[0] switch { '+' => "✓", '-' => "✗", _ => "–" };
                sb.Append($"<li class=\"{cls}\"><span aria-hidden=\"true\">{mark}</span><code>{Kit.Esc(l[1..].Trim())}</code></li>");
            }
            sb.Append("</ul>");
        }
        return sb.Append("</div>").ToString();
    }
}

/// <summary>
/// A folder tree from indented lines (two spaces a level). A name ending in "/" is a folder;
/// "  # note" after a name is a comment; a line starting "*" is highlighted.
/// &lt;?! tree title="ServiceHub" ?&gt;
/// src/
///   Api/
///     Program.cs   # the whole setup
/// &lt;?!/ tree ?&gt;
/// </summary>
public sealed class TreeShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var items = Kit.NonEmpty(Kit.Trim(content)).Select(l =>
        {
            int depth = (l.Length - l.TrimStart().Length) / 2;
            string text = l.Trim();
            bool mark = text.StartsWith('*');
            if (mark) text = text[1..].Trim();
            string? note = null;
            int hash = text.IndexOf(" #", StringComparison.Ordinal);
            if (hash > 0) { note = text[(hash + 2)..].Trim(); text = text[..hash].Trim(); }
            return (Depth: depth, Name: text, Note: note, Mark: mark);
        }).ToList();

        var sb = new StringBuilder("<div class=\"blk blk-tree\">");
        if (a.Get("title", 0) is { } title) sb.Append($"<p class=\"tree-title\">{Kit.Icon("i-layers")}{Kit.Esc(title)}</p>");
        sb.Append("<pre class=\"tree-body\">");
        for (int i = 0; i < items.Count; i++)
        {
            var it = items[i];
            var prefix = new StringBuilder();
            for (int d = 0; d < it.Depth; d++)
            {
                // Is there a later sibling at depth d+1 within this ancestor? Then draw a line.
                // Does anything at depth d+1 still follow before this branch closes?
                bool more = items.Skip(i + 1).TakeWhile(x => x.Depth > d).Any(x => x.Depth == d + 1);
                prefix.Append(d == it.Depth - 1 ? (more ? "├── " : "└── ") : (more ? "│   " : "    "));
            }
            bool folder = it.Name.EndsWith('/');
            sb.Append($"<span class=\"tree-line{(it.Mark ? " is-mark" : "")}\"><span class=\"tree-guide\">{prefix}</span><span class=\"{(folder ? "tree-dir" : "tree-file")}\">{Kit.Esc(it.Name)}</span>");
            if (it.Note is not null) sb.Append($"<span class=\"tree-note\">  # {Kit.Esc(it.Note)}</span>");
            sb.Append("</span>\n");
        }
        return sb.Append("</pre></div>").ToString().Replace("</span>\n</pre>", "</span></pre>");
    }
}

/// <summary>
/// One database table. Each line: name type [pk] [fk Target] [null] [unique] [# note]
/// &lt;?! dbtable Bookings ?&gt;
/// Id int pk
/// SlotId int fk Slots
/// Status text # Pending, Confirmed, Cancelled
/// &lt;?!/ dbtable ?&gt;
/// </summary>
public sealed class DbTableShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var sb = new StringBuilder("<div class=\"blk blk-db\">");
        sb.Append($"<p class=\"db-name\">{Kit.Icon("d-database")}<span>{Kit.Esc(a.Get("name", 0) ?? "table")}</span>");
        if (a.Get("note") is { } n) sb.Append($"<em>{Kit.Esc(n)}</em>");
        sb.Append("</p><table class=\"db-cols\"><tbody>");
        foreach (string raw in Kit.NonEmpty(content))
        {
            string line = raw.Trim();
            string? note = null;
            int hash = line.IndexOf(" #", StringComparison.Ordinal);
            if (hash > 0) { note = line[(hash + 2)..].Trim(); line = line[..hash].Trim(); }
            var w = line.Split(' ', StringSplitOptions.RemoveEmptyEntries).ToList();
            if (w.Count == 0) continue;
            string name = w[0], type = w.Count > 1 ? w[1] : "";
            var tags = new List<string>();
            for (int i = 2; i < w.Count; i++)
            {
                string t = w[i].ToLowerInvariant();
                if (t == "fk" && i + 1 < w.Count) { tags.Add($"<span class=\"db-tag db-fk\">→ {Kit.Esc(w[i + 1])}</span>"); i++; }
                else if (t == "pk") tags.Add("<span class=\"db-tag db-pk\">PK</span>");
                else if (t is "null" or "nullable") tags.Add("<span class=\"db-tag\">null</span>");
                else if (t == "unique") tags.Add("<span class=\"db-tag\">unique</span>");
                else tags.Add($"<span class=\"db-tag\">{Kit.Esc(w[i])}</span>");
            }
            sb.Append($"<tr><th scope=\"row\">{Kit.Esc(name)}</th><td class=\"db-type\">{Kit.Esc(type)}</td><td>{string.Concat(tags)}{(note is null ? "" : $"<span class=\"db-note\">{Kit.Esc(note)}</span>")}</td></tr>");
        }
        return sb.Append("</tbody></table></div>").ToString();
    }
}

/// <summary>
/// Before and after. With "@ before" / "@ after" sections they sit side by side;
/// otherwise lines starting "+" and "-" are coloured like a unified diff.
/// &lt;?! diff lang="csharp" title="BookingService.cs" ?&gt; ... &lt;?!/ diff ?&gt;
/// </summary>
public sealed class DiffShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string lang = a.Get("lang", 0) ?? "plaintext";
        var sections = Kit.Sections(content).Where(s => s.Head is not null).ToList();
        var sb = new StringBuilder("<div class=\"blk blk-diff\">");
        if (a.Get("title") is { } title) sb.Append($"<p class=\"diff-title\">{Kit.Esc(title)}</p>");
        if (sections.Count >= 2)
        {
            sb.Append("<div class=\"diff-split\">");
            for (int i = 0; i < sections.Count; i++)
            {
                string cls = i == 0 ? "diff-old" : "diff-new";
                sb.Append($"<div class=\"{cls}\"><span class=\"ep-label\">{Kit.Esc(sections[i].Head)}</span>{Kit.Code(sections[i].Body, lang)}</div>");
            }
            sb.Append("</div>");
        }
        else
        {
            // No <code> inside, so the build-time highlighter leaves the +/- colours alone.
            sb.Append("<pre class=\"blk-code diff-unified\">");
            foreach (string line in Kit.Trim(content).Split('\n'))
            {
                string cls = line.StartsWith('+') ? "d-add" : line.StartsWith('-') ? "d-del" : "d-ctx";
                sb.Append($"<span class=\"{cls}\">{(line.Length == 0 ? " " : Kit.Esc(line))}</span>"); // each line is a block
            }
            sb.Append("</pre>");
        }
        return sb.Append("</div>").ToString();
    }
}

/// <summary>
/// Horizontal bars, scaled to the largest value. Each line: Label | value | note.
/// &lt;?! bench unit="ms" better="lower" title="Reading 10k rows" ?&gt;
/// Tracking | 41.2
/// AsNoTracking | 18.7 | 2.2× faster
/// &lt;?!/ bench ?&gt;
/// </summary>
public sealed class BenchShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string unit = a.Get("unit", "");
        bool lower = a.Get("better", "lower") == "lower";
        var rows = Kit.NonEmpty(content).Select(l => Kit.Pipe(l, 3)).Select(p =>
        {
            Kit.TryNum(p.ElementAtOrDefault(1) ?? "", out double v);
            return (Label: p[0], Value: v, Raw: p.ElementAtOrDefault(1) ?? "", Note: p.ElementAtOrDefault(2));
        }).ToList();
        double max = rows.Count == 0 ? 1 : Math.Max(rows.Max(r => r.Value), 1e-9);
        double best = rows.Count == 0 ? 0 : lower ? rows.Min(r => r.Value) : rows.Max(r => r.Value);

        var sb = new StringBuilder("<div class=\"blk blk-bench\">");
        if (a.Get("title", 0) is { } title) sb.Append($"<p class=\"bench-title\">{Kit.Esc(title)}<span>{Kit.Esc(lower ? Kit.T(doc, "lower is better", "কম হলে ভালো") : Kit.T(doc, "higher is better", "বেশি হলে ভালো"))}</span></p>");
        sb.Append("<ul class=\"bench-rows\">");
        foreach (var r in rows)
        {
            bool isBest = r.Value == best;
            sb.Append($"<li class=\"{(isBest ? "is-best" : "")}\"><span class=\"bench-label\">{Kit.Inline(r.Label)}</span>"
                + $"<span class=\"bench-track\"><i style=\"width:{Kit.Num(r.Value / max * 100)}%\"></i></span>"
                + $"<span class=\"bench-val\">{Kit.Esc(r.Raw)}{(unit.Length > 0 ? " " + Kit.Esc(unit) : "")}</span>"
                + (r.Note is null ? "" : $"<span class=\"bench-note\">{Kit.Esc(r.Note)}</span>") + "</li>");
        }
        return sb.Append("</ul></div>").ToString();
    }
}

/// <summary>
/// The exact error, what it meant, and the fix.
/// &lt;?! error title="The INSERT that failed" ?&gt;
/// Npgsql.PostgresException: 23505: duplicate key value ...
/// @ what it meant
/// Markdown
/// @ the fix
/// Markdown
/// &lt;?!/ error ?&gt;
/// </summary>
public sealed class ErrorShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var sections = Kit.Sections(content);
        var sb = new StringBuilder("<div class=\"blk blk-error\">");
        sb.Append($"<div class=\"err-head\"><span class=\"err-x\" aria-hidden=\"true\">✗</span>{Kit.Esc(a.Get("title", 0) ?? Kit.T(doc, "Unhandled exception", "এরর"))}</div>");
        foreach (var s in sections)
        {
            if (s.Head is null) sb.Append($"<pre class=\"err-msg\">{Kit.Esc(s.Body)}</pre>");
            else sb.Append($"<div class=\"err-part\"><span class=\"hand\">{Kit.Esc(s.Head)}</span><div class=\"blk-prose\">{Kit.Prose(s.Body)}</div></div>");
        }
        return sb.Append("</div>").ToString();
    }
}

/// <summary>&lt;?! commit hash="a1b2c3d" add=12 del=4 date="2026-03-02" branch="main" ?&gt; subject line, then body &lt;?!/ commit ?&gt;</summary>
public sealed class CommitShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var lines = Kit.Trim(content).Split('\n');
        string subject = lines.FirstOrDefault() ?? "";
        string body = string.Join("\n", lines.Skip(1)).Trim();
        string hash = a.Get("hash", 0) ?? "0000000";
        var sb = new StringBuilder("<div class=\"blk blk-commit\">");
        sb.Append($"<div class=\"commit-dot\" aria-hidden=\"true\"></div><div class=\"commit-main\"><p class=\"commit-meta\">{Kit.Link(a.Get("url"), $"<code>{Kit.Esc(hash[..Math.Min(7, hash.Length)])}</code>")}");
        if (a.Get("branch") is { } br) sb.Append($"<span class=\"commit-branch\">{Kit.Esc(br)}</span>");
        if (a.Get("date") is { } date) sb.Append($"<span>{Kit.Esc(date)}</span>");
        if (a.Get("add") is { } add) sb.Append($"<span class=\"d-add\">+{Kit.Esc(add)}</span>");
        if (a.Get("del") is { } del) sb.Append($"<span class=\"d-del\">−{Kit.Esc(del)}</span>");
        sb.Append($"</p><p class=\"commit-subject\">{Kit.Esc(subject)}</p>");
        if (body.Length > 0) sb.Append($"<pre class=\"commit-body\">{Kit.Esc(body)}</pre>");
        return sb.Append("</div></div>").ToString();
    }
}

/// <summary>
/// An architecture decision record on a form.
/// &lt;?! adr id="ADR-003" status="accepted" date="2026-02" title="Store money as integer paisa" ?&gt;
/// @ context / @ decision / @ consequences (any heads work)
/// &lt;?!/ adr ?&gt;
/// </summary>
public sealed class AdrShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string status = a.Get("status", "accepted").ToLowerInvariant();
        var sb = new StringBuilder("<div class=\"blk blk-adr\">");
        sb.Append($"<div class=\"adr-head\"><span class=\"adr-id\">{Kit.Esc(a.Get("id", "ADR"))}</span><span class=\"adr-title\">{Kit.Esc(a.Get("title", 0) ?? "")}</span>"
            + $"<span class=\"adr-status adr-status--{Kit.Esc(status)}\">{Kit.Esc(status)}</span></div>");
        if (a.Get("date") is { } date) sb.Append($"<p class=\"adr-date\">{Kit.Esc(date)}</p>");
        sb.Append("<dl class=\"adr-body\">");
        foreach (var s in Kit.Sections(content).Where(s => s.Head is not null))
        {
            sb.Append($"<div><dt>{Kit.Esc(s.Head)}</dt><dd>{Kit.Prose(s.Body)}</dd></div>");
        }
        return sb.Append("</dl></div>").ToString();
    }
}
