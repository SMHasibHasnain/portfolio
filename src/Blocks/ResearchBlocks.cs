using System.Text;
using Statiq.Common;

namespace Site.Blocks;

/// <summary>
/// A model card. &lt;?! model name="bangla-sentiment-small" link="https://huggingface.co/..." ?&gt;
/// Base: xlm-roberta-base / Params: 278M / Data: ... / Metric: F1 0.87 / License: MIT
/// &lt;?!/ model ?&gt;
/// </summary>
public sealed class ModelShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string name = a.Get("name", 0) ?? "model";
        var sb = new StringBuilder("<div class=\"blk blk-model\">");
        sb.Append($"<div class=\"model-head\"><span class=\"model-glyph\" aria-hidden=\"true\">{Kit.Icon("b-huggingface", "m")}</span><div><p class=\"model-kicker\">{Kit.Esc(a.Get("kind", Kit.T(doc, "model card", "মডেল কার্ড")))}</p>"
            + $"<p class=\"model-name\">{Kit.Link(a.Get("link"), Kit.Esc(name))}</p></div></div>");
        sb.Append(Kit.Dl(Kit.Facts(content), "facts facts--model"));
        return sb.Append("</div>").ToString();
    }
}

/// <summary>
/// A results table from a Markdown-style pipe table. The best number in each numeric column
/// is set in bold; with baseline="row name", other rows show their change against it.
/// &lt;?! results better="higher" baseline="BERT" caption="Test set, 3 runs" ?&gt;
/// | Model | F1 | Acc |
/// | BERT | 0.81 | 0.84 |
/// | Ours | 0.87 | 0.88 |
/// &lt;?!/ results ?&gt;
/// better takes one value for every column, or a list per column: better="higher;lower".
/// </summary>
public sealed class ResultsShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var rows = Kit.NonEmpty(content)
            .Select(l => l.Trim().Trim('|').Split('|').Select(c => c.Trim()).ToArray())
            .Where(r => !r.All(c => c.Length > 0 && c.All(ch => ch is '-' or ':')))
            .ToList();
        if (rows.Count == 0) return "";
        var head = rows[0];
        var body = rows.Skip(1).ToList();
        var better = a.List("better");
        string Better(int col) => better.Count == 0 ? "higher" : better.Count == 1 ? better[0] : better.ElementAtOrDefault(col - 1) ?? "higher";
        string? baseline = a.Get("baseline");
        var baseRow = body.FirstOrDefault(r => r[0] == baseline);

        var best = new Dictionary<int, double>();
        for (int c = 1; c < head.Length; c++)
        {
            var nums = body.Select(r => Kit.TryNum(r.ElementAtOrDefault(c) ?? "", out double v) ? v : (double?)null).Where(v => v.HasValue).Select(v => v!.Value).ToList();
            if (nums.Count > 1) best[c] = Better(c) == "lower" ? nums.Min() : nums.Max();
        }

        var sb = new StringBuilder("<div class=\"blk blk-results\"><table>");
        if (a.Get("caption", 0) is { } cap) sb.Append($"<caption>{Kit.Inline(cap)}</caption>");
        sb.Append("<thead><tr>");
        for (int c = 0; c < head.Length; c++)
        {
            string arrow = c == 0 || !best.ContainsKey(c) ? "" : Better(c) == "lower" ? " <span class=\"res-dir\" title=\"lower is better\">↓</span>" : " <span class=\"res-dir\" title=\"higher is better\">↑</span>";
            sb.Append($"<th scope=\"col\">{Kit.Inline(head[c])}{arrow}</th>");
        }
        sb.Append("</tr></thead><tbody>");
        foreach (var r in body)
        {
            bool isBase = baseRow is not null && ReferenceEquals(r, baseRow);
            sb.Append($"<tr{(isBase ? " class=\"is-base\"" : "")}><th scope=\"row\">{Kit.Inline(r[0])}{(isBase ? $"<span class=\"res-tag\">{Kit.T(doc, "baseline", "বেসলাইন")}</span>" : "")}</th>");
            for (int c = 1; c < head.Length; c++)
            {
                string cell = r.ElementAtOrDefault(c) ?? "";
                bool num = Kit.TryNum(cell, out double v);
                bool isBest = num && best.TryGetValue(c, out double b) && v == b;
                string delta = "";
                if (num && baseRow is not null && !isBase && Kit.TryNum(baseRow.ElementAtOrDefault(c) ?? "", out double bv) && v != bv)
                {
                    double d = v - bv;
                    bool good = Better(c) == "lower" ? d < 0 : d > 0;
                    delta = $"<span class=\"res-delta {(good ? "is-up" : "is-down")}\">{(d > 0 ? "▲" : "▼")} {Kit.Num(Math.Abs(d))}</span>";
                }
                sb.Append($"<td{(isBest ? " class=\"is-best\"" : "")}>{(isBest ? "<strong>" : "")}{Kit.Inline(cell)}{(isBest ? "</strong>" : "")}{delta}</td>");
            }
            sb.Append("</tr>");
        }
        return sb.Append("</tbody></table></div>").ToString();
    }
}

/// <summary>
/// A conversation with a model. "@ user" / "@ you" / "@ me" sit on the right; any other name
/// ("@ claude", "@ model") on the left. &lt;?! chat model="Claude" ?&gt; ... &lt;?!/ chat ?&gt;
/// </summary>
public sealed class ChatShortcode : Block
{
    private static readonly HashSet<string> Mine = new(StringComparer.OrdinalIgnoreCase) { "user", "you", "me", "আমি" };

    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var sb = new StringBuilder("<div class=\"blk blk-chat\">");
        if (a.Get("model", 0) is { } model) sb.Append($"<p class=\"chat-top\">{Kit.Icon("d-sparkles")}{Kit.Esc(model)}</p>");
        foreach (var s in Kit.Sections(content).Where(s => s.Head is not null))
        {
            bool mine = Mine.Contains(s.Head!);
            sb.Append($"<div class=\"chat-msg {(mine ? "is-me" : "is-ai")}\"><span class=\"chat-who\">{Kit.Esc(s.Head)}</span><div class=\"chat-bubble\">{Kit.Prose(s.Body)}</div></div>");
        }
        return sb.Append("</div>").ToString();
    }
}

/// <summary>
/// A prompt on an index card, with a copy button per part.
/// &lt;?! prompt title="Summarise a paper" ?&gt; @ system ... @ user ... &lt;?!/ prompt ?&gt;
/// </summary>
public sealed class PromptShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var sections = Kit.Sections(content).ToList();
        var sb = new StringBuilder("<div class=\"blk blk-prompt\">");
        sb.Append($"<p class=\"prompt-title\"><span class=\"hand\">{Kit.Esc(Kit.T(doc, "prompt", "প্রম্পট"))}</span>{Kit.Esc(a.Get("title", 0) ?? "")}</p>");
        foreach (var s in sections)
        {
            string id = Kit.Id("prompt");
            sb.Append($"<div class=\"prompt-part\"><div class=\"prompt-bar\"><span class=\"prompt-role\">{Kit.Esc(s.Head ?? "prompt")}</span>{Kit.CopyButton(doc, id)}</div><pre id=\"{id}\" class=\"prompt-text\">{Kit.Esc(s.Body)}</pre></div>");
        }
        return sb.Append("</div>").ToString();
    }
}

/// <summary>
/// A lab-notebook entry: what I expected, what I did, what happened.
/// &lt;?! hypothesis verdict="wrong" date="2026-03-04" ?&gt; @ I thought ... @ I tried ... @ What happened ... &lt;?!/ hypothesis ?&gt;
/// verdict: right, wrong or mixed.
/// </summary>
public sealed class HypothesisShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string verdict = a.Get("verdict", 0) ?? "";
        string stamp = verdict switch
        {
            "right" or "confirmed" => Kit.T(doc, "confirmed", "মিলেছে"),
            "wrong" => Kit.T(doc, "wrong", "মেলেনি"),
            "mixed" => Kit.T(doc, "partly", "আংশিক"),
            _ => "",
        };
        var sb = new StringBuilder($"<div class=\"blk blk-hypo hypo--{Kit.Esc(verdict)}\">");
        if (a.Get("date") is { } date) sb.Append($"<p class=\"hypo-date\">{Kit.Esc(date)}</p>");
        foreach (var s in Kit.Sections(content).Where(s => s.Head is not null))
        {
            sb.Append($"<div class=\"hypo-row\"><span class=\"hand\">{Kit.Esc(s.Head)}</span><div class=\"blk-prose\">{Kit.Prose(s.Body)}</div></div>");
        }
        if (stamp.Length > 0) sb.Append($"<span class=\"stamp hypo-stamp\">{Kit.Esc(stamp)}</span>");
        return sb.Append("</div>").ToString();
    }
}

/// <summary>
/// A confusion matrix: rows are the true class, columns the predicted one.
/// &lt;?! confusion labels="positive; neutral; negative" ?&gt;
/// 50 3 1
/// 4 41 6
/// 0 5 47
/// &lt;?!/ confusion ?&gt;
/// </summary>
public sealed class ConfusionShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var labels = a.List("labels");
        var grid = Kit.NonEmpty(content).Select(l => l.Split(new[] { ' ', '\t', ',' }, StringSplitOptions.RemoveEmptyEntries)
            .Select(x => Kit.TryNum(x, out double v) ? v : 0).ToArray()).ToList();
        double max = grid.SelectMany(r => r).DefaultIfEmpty(1).Max();
        var sb = new StringBuilder("<div class=\"blk blk-confusion\"><table>");
        sb.Append($"<caption>{Kit.Esc(a.Get("caption", Kit.T(doc, "rows: true · columns: predicted", "সারি: আসল · কলাম: অনুমান")))}</caption><thead><tr><td></td>");
        for (int c = 0; c < (grid.FirstOrDefault()?.Length ?? 0); c++) sb.Append($"<th scope=\"col\">{Kit.Esc(labels.ElementAtOrDefault(c) ?? (c + 1).ToString())}</th>");
        sb.Append("</tr></thead><tbody>");
        for (int r = 0; r < grid.Count; r++)
        {
            sb.Append($"<tr><th scope=\"row\">{Kit.Esc(labels.ElementAtOrDefault(r) ?? (r + 1).ToString())}</th>");
            for (int c = 0; c < grid[r].Length; c++)
            {
                double v = grid[r][c];
                int pct = max == 0 ? 0 : (int)Math.Round(v / max * 100);
                sb.Append($"<td class=\"{(r == c ? "is-diag" : "is-off")}\" style=\"--v:{pct}%\">{Kit.Num(v)}</td>");
            }
            sb.Append("</tr>");
        }
        return sb.Append("</tbody></table></div>").ToString();
    }
}

/// <summary>
/// A small line chart drawn at build time. Works inline in a sentence too.
/// &lt;?! sparkline values="2.1, 1.4, 0.9, 0.7, 0.62" label="training loss" ?&gt;
/// Add size="large" for a bigger chart with its first and last values.
/// </summary>
public sealed class SparklineShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var vals = (a.Get("values", 0) ?? content).Split(new[] { ',', ' ', '\n' }, StringSplitOptions.RemoveEmptyEntries)
            .Select(x => Kit.TryNum(x, out double v) ? v : double.NaN).Where(v => !double.IsNaN(v)).ToList();
        if (vals.Count < 2) return "";
        bool large = a.Get("size") == "large";
        double w = large ? 560 : 96, h = large ? 120 : 22, pad = large ? 8 : 2;
        double min = vals.Min(), max = vals.Max(), span = max - min == 0 ? 1 : max - min;
        string pts = string.Join(" ", vals.Select((v, i) => $"{Kit.Num(pad + i * (w - 2 * pad) / (vals.Count - 1))},{Kit.Num(h - pad - (v - min) / span * (h - 2 * pad))}"));
        string last = pts.Split(' ')[^1];
        string label = a.Get("label", "");
        string svg = $"<svg class=\"spark-svg\" viewBox=\"0 0 {Kit.Num(w)} {Kit.Num(h)}\" width=\"{Kit.Num(w)}\" height=\"{Kit.Num(h)}\" role=\"img\" aria-label=\"{Kit.Esc(label)}: {Kit.Esc(string.Join(", ", vals.Select(Kit.Num)))}\">"
            + $"<polyline points=\"{pts}\"/><circle cx=\"{last.Split(',')[0]}\" cy=\"{last.Split(',')[1]}\" r=\"{(large ? 4 : 2.2)}\"/></svg>";
        if (!large) return $"<span class=\"blk-spark\">{svg}{(label.Length > 0 ? $"<span class=\"spark-label\">{Kit.Esc(label)}</span>" : "")}</span>";
        return $"<div class=\"blk blk-spark blk-spark--large\"><p class=\"spark-head\"><span>{Kit.Esc(label)}</span><span class=\"spark-range\">{Kit.Num(vals[0])} → <b>{Kit.Num(vals[^1])}</b></span></p>{svg}</div>";
    }
}
