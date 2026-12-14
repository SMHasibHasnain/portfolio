using System.Text;
using Statiq.Common;

namespace Site.Blocks;

/// <summary>&lt;?! tldr ?&gt; - three short lines &lt;?!/ tldr ?&gt; The point of the post before the post.</summary>
public sealed class TldrShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc) =>
        $"<div class=\"blk blk-tldr\"><p class=\"tldr-h\">{Kit.Esc(a.Get("title", 0) ?? Kit.T(doc, "block.in-short"))}</p><div class=\"blk-prose\">{Kit.Prose(content)}</div></div>";
}

/// <summary>
/// &lt;?! timeline ?&gt;
/// @ March 2026 | Started the backend
/// Markdown
/// &lt;?!/ timeline ?&gt;
/// </summary>
public sealed class TimelineShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var sb = new StringBuilder("<ol class=\"blk blk-timeline\">");
        foreach (var s in Kit.Sections(content).Where(s => s.Head is not null))
        {
            var p = Kit.Pipe(s.Head, 2);
            string when = p.Length > 1 ? p[0] : "", what = p.Length > 1 ? p[1] : p[0];
            sb.Append($"<li><span class=\"tl-when\">{Kit.Esc(when)}</span><p class=\"tl-what\">{Kit.Inline(what)}</p>{(s.Body.Length > 0 ? $"<div class=\"blk-prose\">{Kit.Prose(s.Body)}</div>" : "")}</li>");
        }
        return sb.Append("</ol>").ToString();
    }
}

/// <summary>
/// Numbered steps. "@ Title" starts one; "@ [x] Title" marks it done.
/// &lt;?! steps ?&gt; @ Install the SDK ... @ Create the project ... &lt;?!/ steps ?&gt;
/// </summary>
public sealed class StepsShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var sb = new StringBuilder("<ol class=\"blk blk-steps\">");
        foreach (var s in Kit.Sections(content).Where(s => s.Head is not null))
        {
            string head = s.Head!;
            bool done = head.StartsWith("[x]", StringComparison.OrdinalIgnoreCase);
            if (done) head = head[3..].Trim();
            sb.Append($"<li class=\"{(done ? "is-done" : "")}\"><p class=\"step-h\">{Kit.Inline(head)}</p>{(s.Body.Length > 0 ? $"<div class=\"blk-prose\">{Kit.Prose(s.Body)}</div>" : "")}</li>");
        }
        return sb.Append("</ol>").ToString();
    }
}

/// <summary>&lt;?! proscons ?&gt; @ pros - ... @ cons - ... &lt;?!/ proscons ?&gt; (any two heads work: "@ EF Core", "@ Dapper")</summary>
public sealed class ProsConsShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var sections = Kit.Sections(content).Where(s => s.Head is not null).ToList();
        var sb = new StringBuilder($"<div class=\"blk blk-pc\" style=\"--cols:{Math.Max(1, sections.Count)}\">");
        for (int i = 0; i < sections.Count; i++)
        {
            string cls = sections.Count == 2 ? (i == 0 ? "pc-pro" : "pc-con") : "pc-col";
            sb.Append($"<div class=\"{cls}\"><p class=\"pc-h\">{Kit.Inline(sections[i].Head)}</p><div class=\"blk-prose\">{Kit.Prose(sections[i].Body)}</div></div>");
        }
        return sb.Append("</div>").ToString();
    }
}

/// <summary>&lt;?! stats ?&gt; 63 | endpoints / 3 | roles / 56 | tests, all green &lt;?!/ stats ?&gt;</summary>
public sealed class StatsShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var sb = new StringBuilder("<dl class=\"blk blk-stats\">");
        foreach (string l in Kit.NonEmpty(content))
        {
            var p = Kit.Pipe(l, 3);
            sb.Append($"<div><dt>{Kit.Inline(p.ElementAtOrDefault(1) ?? "")}</dt><dd>{Kit.Esc(p[0])}</dd>{(p.Length > 2 ? $"<p class=\"stat-note\">{Kit.Inline(p[2])}</p>" : "")}</div>");
        }
        return sb.Append("</dl>").ToString();
    }
}

/// <summary>
/// A hill profile, measured in building floors. One "place | height" a line,
/// or "place | height | km-from-start" on every line to scale x by distance
/// (then the steepest segment is the truly steepest, drawn red);
/// unit="ft" (default) or "m". The peak is labelled with its height and how
/// many floors that is (10 ft / 3 m a floor), and a 45-floor building stands
/// beside the profile at the same scale, so the hill towers over it honestly.
/// note="..." is the writer's own short words about the climb, set small
/// in margin red inside the graph, immediately right of the steepest
/// segment; no angle, no steepness words are generated.
/// &lt;?! elevation title="দেবতা পাহাড়" unit="ft" note="প্রায় খাড়া নামা ↓" ?&gt;
/// থুইসা পাড়া | 1200 | 0
/// চূড়া | 1900 | 1.2
/// ভেলাখুম | 700 | 1.5
/// &lt;?!/ elevation ?&gt;
/// Geometry mirrors tools/obsidian/src/elevation.ts; keep them in step.
/// </summary>
public sealed class ElevationShortcode : Block
{
    private const int BuildingFloors = 45;

    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string unit = (a.Get("unit") ?? "ft").ToLowerInvariant();
        if (unit is not ("ft" or "m"))
            throw new InvalidOperationException($"{doc.Source}: elevation unit=\"{unit}\" should be ft or m.");
        static string Western(string raw) =>
            string.Concat(raw.Select(ch => ch is >= '০' and <= '৯' ? (char)('0' + ch - '০') : ch));
        var points = new List<(string Name, double Value, double? Km)>();
        foreach (string l in Kit.NonEmpty(content))
        {
            var p = Kit.Pipe(l, 3);
            string raw = p.Length > 1 ? p[1] : "";
            if ((p.Length != 2 && p.Length != 3) || p[0].Length == 0)
                throw new InvalidOperationException($"{doc.Source}: elevation line \"{l.Trim()}\" should read \"place | height\" or \"place | height | km\", like \"চূড়া | 1900 | 1.2\".");
            if (!Kit.TryNum(Western(raw), out double v) || v <= 0)
                throw new InvalidOperationException($"{doc.Source}: elevation line \"{l.Trim()}\": \"{raw}\" is not a height above zero.");
            double? km = null;
            if (p.Length == 3)
            {
                if (!Kit.TryNum(Western(p[2]), out double k) || k < 0)
                    throw new InvalidOperationException($"{doc.Source}: elevation line \"{l.Trim()}\": \"{p[2]}\" is not a distance in km from the start.");
                km = k;
            }
            points.Add((p[0], v, km));
        }
        if (points.Count < 2)
            throw new InvalidOperationException($"{doc.Source}: elevation needs at least two places, one \"place | height\" a line.");
        int withKm = points.Count(p => p.Km is not null);
        if (withKm > 0 && withKm < points.Count)
            throw new InvalidOperationException($"{doc.Source}: elevation distances are all-or-none: give km from the start on every line, or on none.");
        for (int i = 1; i < points.Count; i++)
            if (points[i].Km is { } k && k <= points[i - 1].Km)
                throw new InvalidOperationException($"{doc.Source}: elevation distances must grow along the route: \"{points[i].Name}\" is not further than \"{points[i - 1].Name}\".");

        double perFloor = unit == "ft" ? 10 : 3;
        double building = BuildingFloors * perFloor;
        double peak = points.Max(p => p.Value);
        int peakAt = points.FindIndex(p => p.Value == peak);
        // One honest scale for hill and building: the taller reaches the top.
        const double ground = 252, top = 58, x0 = 96, x1 = 624, bx = 20, bw = 34;
        double scale = (ground - top) / Math.Max(peak, building);
        bool byKm = points[0].Km is not null;
        double km0 = points[0].Km ?? 0, km1 = points[^1].Km ?? 1;
        double X(int i) => x0 + (byKm ? (points[i].Km!.Value - km0) / (km1 - km0) : (double)i / (points.Count - 1)) * (x1 - x0);
        double Y(double v) => ground - v * scale;
        string lang = Kit.Lang(doc);
        string height = $"{Site.Lang.Digits(((long)Math.Round(peak)).ToString("#,##0", System.Globalization.CultureInfo.InvariantCulture), lang)} {Kit.T(doc, unit == "ft" ? "block.elevation-ft" : "block.elevation-m")}";
        string floors = Kit.T(doc, "block.elevation-floors", ("floors", (int)Math.Round(peak / perFloor)));
        string buildingLabel = Kit.T(doc, "block.elevation-building", ("floors", BuildingFloors));
        // Steepest segment: by real angle with distances, else biggest change
        // as a share of the peak. Mirrors steepestSegment in elevation.ts.
        double perKm = unit == "ft" ? 3280.84 : 1000;
        int steepAt = 0; double steepAngle = -1, steepShare = -1;
        for (int i = 0; i + 1 < points.Count; i++)
        {
            double change = points[i + 1].Value - points[i].Value;
            double share = Math.Abs(change) / peak;
            double angle = byKm ? Math.Atan(Math.Abs(change) / ((points[i + 1].Km!.Value - points[i].Km!.Value) * perKm)) * 180 / Math.PI : -1;
            if (byKm ? angle > steepAngle : share > steepShare)
            { steepAt = i; steepAngle = angle; steepShare = share; }
        }
        string line = string.Join(" ", points.Select((p, i) => $"{Kit.Num(X(i))},{Kit.Num(Y(p.Value))}"));
        string? note = a.Get("note");
        var sb = new StringBuilder("<div class=\"blk blk-elevation\">");
        if (a.Get("title", 0) is { } title) sb.Append($"<p class=\"elev-title\">{Kit.Esc(title)}</p>");
        sb.Append($"<svg class=\"elev-svg\" viewBox=\"0 0 640 300\" role=\"img\" aria-label=\"{Kit.Esc(height)} — {Kit.Esc(floors)}\">");
        double bTop = Y(building);
        sb.Append($"<rect class=\"elev-building\" x=\"{Kit.Num(bx)}\" y=\"{Kit.Num(bTop)}\" width=\"{Kit.Num(bw)}\" height=\"{Kit.Num(ground - bTop)}\"/>");
        for (double wy = bTop + 10; wy < ground - 8; wy += 13)
            for (double wx = bx + 6; wx < bx + bw - 5; wx += 9)
                sb.Append($"<rect class=\"elev-win\" x=\"{Kit.Num(wx)}\" y=\"{Kit.Num(wy)}\" width=\"4\" height=\"6\"/>");
        sb.Append($"<text class=\"elev-building-label\" x=\"{Kit.Num(bx + bw / 2)}\" y=\"{Kit.Num(bTop - 8)}\" text-anchor=\"middle\">{Kit.Esc(buildingLabel)}</text>");
        sb.Append($"<polygon class=\"elev-area\" points=\"{Kit.Num(X(0))},{Kit.Num(ground)} {line} {Kit.Num(X(points.Count - 1))},{Kit.Num(ground)}\"/>");
        sb.Append($"<polyline class=\"elev-line\" points=\"{line}\"/>");
        double smx = (X(steepAt) + X(steepAt + 1)) / 2, smy = (Y(points[steepAt].Value) + Y(points[steepAt + 1].Value)) / 2;
        sb.Append($"<line class=\"elev-steep\" x1=\"{Kit.Num(X(steepAt))}\" y1=\"{Kit.Num(Y(points[steepAt].Value))}\" x2=\"{Kit.Num(X(steepAt + 1))}\" y2=\"{Kit.Num(Y(points[steepAt + 1].Value))}\"/>");
        // The writer's short note, small inside the graph immediately right
        // of the steep segment's midpoint, clamped inside the card, wrapped
        // to at most two lines. Mirrors noteLines in elevation.ts.
        if (!string.IsNullOrWhiteSpace(note))
        {
            static double NoteWidth(string s) => s.Sum(ch =>
                System.Globalization.CharUnicodeInfo.GetUnicodeCategory(ch)
                    == System.Globalization.UnicodeCategory.NonSpacingMark ? 0
                : ch == ' ' ? 4 : ch < 128 ? 7.5 : 9.5);
            double nx = Math.Min(smx + 18, 640 - 108);
            double maxW = 640 - 8 - nx;
            var lines = new List<string>();
            string cur = "";
            foreach (string word in note.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries))
            {
                string next = cur.Length == 0 ? word : cur + " " + word;
                if (cur.Length > 0 && NoteWidth(next) > maxW && lines.Count < 1) { lines.Add(cur); cur = word; }
                else cur = next;
            }
            if (cur.Length > 0) lines.Add(cur);
            double widest = Math.Max(lines.Max(NoteWidth), 1);
            int size = widest > maxW ? Math.Max(11, (int)Math.Floor(14 * maxW / widest)) : 14;
            if (lines.Count > 0 && NoteWidth(lines[^1]) * size / 14 > maxW)
            {
                string last = lines[^1];
                while (last.Length > 0 && NoteWidth(last + "…") * size / 14 > maxW)
                    last = last[..^1].TrimEnd();
                lines[^1] = last + "…";
            }
            double y0 = lines.Count > 1 ? smy - 2 : smy + 5;
            sb.Append($"<text class=\"elev-note\" x=\"{Kit.Num(nx)}\" y=\"{Kit.Num(y0)}\" font-size=\"{size}\">");
            for (int i = 0; i < lines.Count; i++)
                sb.Append(i == 0 ? Kit.Esc(lines[i])
                    : $"<tspan x=\"{Kit.Num(nx)}\" dy=\"17\">{Kit.Esc(lines[i])}</tspan>");
            sb.Append("</text>");
        }
        for (int i = 0; i < points.Count; i++)
            if (i != peakAt) sb.Append($"<circle class=\"elev-dot\" cx=\"{Kit.Num(X(i))}\" cy=\"{Kit.Num(Y(points[i].Value))}\" r=\"3\"/>");
        sb.Append($"<line class=\"elev-ground\" x1=\"8\" y1=\"{Kit.Num(ground)}\" x2=\"632\" y2=\"{Kit.Num(ground)}\"/>");
        double px = X(peakAt), py = Y(peak);
        bool right = px < 430;
        double lx = right ? px + 14 : px - 14;
        string anchor = right ? "start" : "end";
        sb.Append($"<circle class=\"elev-peak\" cx=\"{Kit.Num(px)}\" cy=\"{Kit.Num(py)}\" r=\"5\"/>");
        sb.Append($"<text class=\"elev-height\" x=\"{Kit.Num(lx)}\" y=\"{Kit.Num(py - 4)}\" text-anchor=\"{anchor}\">{Kit.Esc(height)}</text>");
        sb.Append($"<text class=\"elev-floors\" x=\"{Kit.Num(lx)}\" y=\"{Kit.Num(py + 16)}\" text-anchor=\"{anchor}\">{Kit.Esc(floors)}</text>");
        for (int i = 0; i < points.Count; i++)
            sb.Append($"<text class=\"elev-place\" x=\"{Kit.Num(Math.Min(Math.Max(X(i), 70), 610))}\" y=\"{Kit.Num(ground + 22)}\" text-anchor=\"middle\">{Kit.Esc(points[i].Name)}</text>");
        sb.Append("</svg>");
        return sb.Append("</div>").ToString();
    }
}

/// <summary>
/// What it cost, on a till receipt. Each line "Item: amount"; a "Total" line is set apart.
/// &lt;?! receipt title="What the capstone cost" date="Dec 2025" ?&gt; ... &lt;?!/ receipt ?&gt;
/// </summary>
public sealed class ReceiptShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var sb = new StringBuilder("<div class=\"blk blk-receipt\"><div class=\"rc-paper\">");
        sb.Append($"<p class=\"rc-shop\">{Kit.Esc(a.Get("title", 0) ?? Kit.T(doc, "block.what-it-cost"))}</p>");
        if (a.Get("date") is { } date) sb.Append($"<p class=\"rc-date\">{Kit.Esc(date)}</p>");
        sb.Append("<dl class=\"rc-lines\">");
        foreach (var (k, v) in Kit.Facts(content))
        {
            bool total = k.Equals("total", StringComparison.OrdinalIgnoreCase) || k == "মোট";
            sb.Append($"<div{(total ? " class=\"rc-total\"" : "")}><dt>{Kit.Esc(k)}</dt><dd>{Kit.Esc(v)}</dd></div>");
        }
        sb.Append("</dl>");
        sb.Append($"<p class=\"rc-foot\">{Kit.Esc(a.Get("footer", Kit.T(doc, "block.thank-you-come-again")))}</p>");
        return sb.Append("</div></div>").ToString();
    }
}

/// <summary>&lt;?! phone image="/assets/app.png" alt="..." caption="..." ?&gt; — a phone around a mobile screenshot.</summary>
public sealed class PhoneShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string img = a.Get("image", 0) ?? "";
        string alt = a.Get("alt") ?? throw new InvalidOperationException($"{doc.Source}: phone \"{img}\" needs alt text.");
        string cap = a.Get("caption") ?? content.Trim();
        return $"<div class=\"blk blk-phone\"><div class=\"phone-body\"><span class=\"phone-notch\" aria-hidden=\"true\"></span><img src=\"{Kit.Esc(img)}\" alt=\"{Kit.Esc(alt)}\" loading=\"lazy\"></div>"
            + (cap.Length > 0 ? $"<p class=\"phone-cap\">{Kit.Inline(cap)}</p>" : "") + "</div>";
    }
}

/// <summary>&lt;?! glossary ?&gt; Migration: ডেটাবেসের গঠন বদলানোর একটা ধাপ ... &lt;?!/ glossary ?&gt;</summary>
public sealed class GlossaryShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var sb = new StringBuilder("<div class=\"blk blk-gloss\">");
        sb.Append($"<p class=\"gloss-h\"><span class=\"hand\">{Kit.Esc(a.Get("title", 0) ?? Kit.T(doc, "block.words-in-this-post"))}</span></p><dl>");
        foreach (var (k, v) in Kit.Facts(content)) sb.Append($"<div><dt lang=\"en\">{Kit.Esc(k)}</dt><dd>{Kit.Inline(v)}</dd></div>");
        return sb.Append("</dl></div>").ToString();
    }
}

/// <summary>&lt;?! flashcard q="What does AsNoTracking skip?" ?&gt; answer Markdown &lt;?!/ flashcard ?&gt; — opens on click, no script.</summary>
public sealed class FlashcardShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc) =>
        $"<details class=\"blk blk-flash\"><summary><span class=\"flash-q\">{Kit.Inline(a.Get("q", 0) ?? "?")}</span><span class=\"flash-hint\">{Kit.T(doc, "block.tap-for-the-answer")}</span></summary><div class=\"flash-a blk-prose\">{Kit.Prose(content)}</div></details>";
}

/// <summary>
/// A bug ticket or a short postmortem.
/// &lt;?! ticket id="BUG-12" severity="high" title="Double bookings at midnight" status="fixed" ?&gt;
/// @ symptom ... @ cause ... @ fix ... @ lesson ...
/// &lt;?!/ ticket ?&gt;
/// </summary>
public sealed class TicketShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string sev = a.Get("severity", "medium").ToLowerInvariant();
        var sb = new StringBuilder($"<div class=\"blk blk-ticket sev--{Kit.Esc(sev)}\">");
        sb.Append($"<div class=\"tk-head\"><span class=\"tk-id\">{Kit.Esc(a.Get("id", "BUG"))}</span><span class=\"tk-sev\">{Kit.Esc(sev)}</span>{(a.Get("status") is { } st ? $"<span class=\"tk-status\">{Kit.Esc(st)}</span>" : "")}</div>");
        sb.Append($"<p class=\"tk-title\">{Kit.Inline(a.Get("title", 0) ?? "")}</p><dl class=\"tk-body\">");
        foreach (var s in Kit.Sections(content).Where(s => s.Head is not null)) sb.Append($"<div><dt>{Kit.Esc(s.Head)}</dt><dd>{Kit.Prose(s.Body)}</dd></div>");
        return sb.Append("</dl></div>").ToString();
    }
}

/// <summary>
/// A messaging-app thread. "@ me 10:42" sits on the right; any other name on the left.
/// &lt;?! messages title="Client" ?&gt; @ Client 10:40 ... @ me 10:42 ... &lt;?!/ messages ?&gt;
/// </summary>
public sealed class MessagesShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var sb = new StringBuilder("<div class=\"blk blk-msgs\">");
        sb.Append($"<p class=\"msgs-top\"><span class=\"msgs-avatar\" aria-hidden=\"true\">{Kit.Esc((a.Get("title", 0) ?? "?")[..1].ToUpperInvariant())}</span>{Kit.Esc(a.Get("title", 0) ?? "")}</p><div class=\"msgs-list\">");
        foreach (var s in Kit.Sections(content).Where(s => s.Head is not null))
        {
            var words = s.Head!.Split(' ', 2);
            string who = words[0];
            string time = words.Length > 1 ? words[1] : "";
            bool me = who.Equals("me", StringComparison.OrdinalIgnoreCase) || who == "আমি";
            sb.Append($"<div class=\"msg {(me ? "is-me" : "is-them")}\"><div class=\"msg-text\">{Kit.Inline(s.Body)}</div><span class=\"msg-time\">{Kit.Esc(time)}{(me ? " ✓✓" : "")}</span></div>");
        }
        return sb.Append("</div></div>").ToString();
    }
}

/// <summary>&lt;?! keys Ctrl+Shift+P /?&gt; — keyboard keys, inline in a sentence.</summary>
public sealed class KeysShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string combo = a.Get("keys", 0) ?? content.Trim();
        var keys = combo.Split('+').Select(k => k.Trim()).Where(k => k.Length > 0).Select(k => $"<kbd>{Kit.Esc(k)}</kbd>");
        return $"<span class=\"blk-keys\">{string.Join("<span aria-hidden=\"true\">+</span>", keys)}</span>";
    }
}

/// <summary>&lt;?! quote by="Edsger Dijkstra" source="EWD 340" ?&gt; the words &lt;?!/ quote ?&gt; — a big pull quote.</summary>
public sealed class QuoteShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string by = a.Get("by", 0) ?? "";
        string src = a.Get("source", "");
        return $"<div class=\"blk blk-quote\"><blockquote>{Kit.Prose(content)}</blockquote>"
            + (by.Length > 0 ? $"<p class=\"quote-by\">— {Kit.Link(a.Get("link"), Kit.Esc(by))}{(src.Length > 0 ? $", <cite>{Kit.Esc(src)}</cite>" : "")}</p>" : "")
            + "</div>";
    }
}

/// <summary>
/// A line between parts of a post, in one of several looks:
/// &lt;?! divider wave /?&gt;, &lt;?! divider label "The next day" /?&gt;. Without a look it is "stars".
/// Looks: stars, wave, pen, stitch, scissors, holes, torn, ledger, fleuron, trail, label, fade.
/// </summary>
public sealed class DividerShortcode : Block
{
    public static readonly string[] Looks = { "stars", "wave", "pen", "stitch", "scissors", "holes", "torn", "ledger", "fleuron", "trail", "label", "fade" };

    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string look = (a.Get("look", 0) ?? "stars").ToLowerInvariant();
        if (!Looks.Contains(look)) look = "stars";
        string? text = a.Get("text", 1) ?? (content.Trim().Length > 0 ? content.Trim() : null);
        if (look == "label" && text is null) look = "fade";

        string mark = look switch
        {
            "stars" => "<span class=\"rule-mark\" aria-hidden=\"true\">✻ ✻ ✻</span>",
            "fleuron" => "<span class=\"rule-mark\" aria-hidden=\"true\">❦</span>",
            "scissors" => "<span class=\"rule-mark\" aria-hidden=\"true\">✂</span>",
            "trail" => $"<span class=\"rule-mark\">{Kit.Icon("i-pin")}</span>",
            "label" => $"<span class=\"rule-mark\">{Kit.Inline(text!)}</span>",
            _ => "",
        };
        string label = look == "label" ? "" : text is null ? "" : $" aria-label=\"{Kit.Esc(text)}\"";
        return $"<div class=\"blk blk-rule rule--{look}\" role=\"separator\"{label}>{mark}</div>";
    }
}
