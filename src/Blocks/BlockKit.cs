using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using Markdig;
using Statiq.Common;

namespace Site.Blocks;

/// <summary>
/// Shared pieces for the ready-made blocks a post or project can use (see BLOCKS.md).
/// Every block is a pre-render shortcode, written the same way:
///
///   &lt;?! name positional key="value" ?&gt;
///   Key: Value          a fact (most blocks)
///   @ heading           starts a section; Markdown below it is that section's text
///   &lt;?!/ name ?&gt;
///
/// A block's HTML never has a blank line, so Markdown keeps it in one piece.
/// </summary>
public sealed class BlockArgs
{
    private readonly KeyValuePair<string, string>[] _args;

    public BlockArgs(KeyValuePair<string, string>[] args) => _args = args ?? Array.Empty<KeyValuePair<string, string>>();

    /// <summary>The n-th value written without a key (<c>&lt;?! endpoint GET /api ?&gt;</c>).</summary>
    public string? At(int n) => _args.Where(a => string.IsNullOrEmpty(a.Key)).Select(a => a.Value).ElementAtOrDefault(n);

    public string? Get(string key) =>
        _args.FirstOrDefault(a => string.Equals(a.Key, key, StringComparison.OrdinalIgnoreCase)).Value is { } v && v.Trim().Length > 0 ? v.Trim() : null;

    public string Get(string key, string fallback) => Get(key) ?? fallback;

    /// <summary>A keyed value, else the n-th positional one.</summary>
    public string? Get(string key, int position) => Get(key) ?? At(position);

    public double? Number(string key) =>
        double.TryParse(Get(key), NumberStyles.Float, CultureInfo.InvariantCulture, out double d) ? d : null;

    public IReadOnlyList<string> List(string key, char sep = ';') =>
        (Get(key) ?? "").Split(sep).Select(s => s.Trim()).Where(s => s.Length > 0).ToList();
}

public sealed record Section(string? Head, string Body);

public static class Kit
{
    private static readonly MarkdownPipeline Md = new MarkdownPipelineBuilder().UseAdvancedExtensions().Build();
    private static readonly Regex FactLine = new(@"^\s*([^:\n]{1,40}?)\s*:\s+(.*)$");

    public static string Lang(IDocument doc) => doc.GetString(SiteKeys.InLanguage, "en");

    /// <summary>Interface text (data/strings/*.yml) in the page's language.</summary>
    public static string T(IDocument doc, string key) => Site.Lang.T(key, Lang(doc));

    /// <summary>Interface text with its {placeholders} filled in.</summary>
    public static string T(IDocument doc, string key, params (string Name, object? Value)[] values) => Site.Lang.T(key, Lang(doc), values);

    public static string Esc(string? s) => (s ?? "").Replace("&", "&amp;").Replace("<", "&lt;").Replace(">", "&gt;").Replace("\"", "&quot;");

    /// <summary>Markdown to HTML, kept inline (no wrapping &lt;p&gt;) when it is a single paragraph.</summary>
    public static string Inline(string? md)
    {
        string html = Prose(md);
        return html.StartsWith("<p>") && html.EndsWith("</p>") && html.IndexOf("<p>", 1, StringComparison.Ordinal) < 0
            ? html[3..^4]
            : html;
    }

    public static string Prose(string? md) =>
        string.IsNullOrWhiteSpace(md) ? "" : Markdown.ToHtml(Dedent(md), Md).Trim();

    /// <summary>
    /// Markdown ends an HTML block at a blank line, so a blank line inside a block (in code,
    /// say) gets a no-break space: it still looks empty, but Markdown no longer sees it as blank.
    /// </summary>
    public static string NoBlankLines(string html) =>
        string.Join("\n", html.Replace("\r", "").Split('\n').Select(l => l.Trim().Length == 0 ? "\u00A0" : l));

    public static string Lines(string? content) => (content ?? "").Replace("\r", "");

    public static IEnumerable<string> NonEmpty(string? content) =>
        Lines(content).Split('\n').Select(l => l.TrimEnd()).Where(l => l.Trim().Length > 0);

    /// <summary>"Key: Value" lines. Lines without a colon become a fact with an empty key.</summary>
    public static IReadOnlyList<(string Key, string Value)> Facts(string? content) =>
        NonEmpty(content).Select(l =>
        {
            var m = FactLine.Match(l);
            return m.Success ? (m.Groups[1].Value.Trim(), m.Groups[2].Value.Trim()) : ("", l.Trim());
        }).ToList();

    /// <summary>True when every line reads "Key: Value", so a block can show facts instead of prose.</summary>
    public static bool LooksLikeFacts(string? content)
    {
        var lines = NonEmpty(content).ToList();
        return lines.Count > 0 && lines.All(l => FactLine.IsMatch(l) && !l.TrimStart().StartsWith("- "));
    }

    /// <summary>
    /// Splits content at lines starting with "@ " (an at sign and a space, so C# attributes,
    /// decorators and BibTeX stay code). Text before the first one is a section with no head.
    /// </summary>
    public static IReadOnlyList<Section> Sections(string? content)
    {
        var result = new List<Section>();
        string? head = null;
        var body = new StringBuilder();
        bool started = false;
        foreach (string line in Lines(content).Split('\n'))
        {
            if (line.StartsWith("@ ") || line == "@")
            {
                if (started || body.ToString().Trim().Length > 0) result.Add(new(head, Trim(body.ToString())));
                head = line.Length > 1 ? line[2..].Trim() : "";
                body.Clear();
                started = true;
            }
            else
            {
                body.AppendLine(line);
            }
        }
        if (started || body.ToString().Trim().Length > 0) result.Add(new(head, Trim(body.ToString())));
        return result;
    }

    /// <summary>"a | b | c" split and trimmed.</summary>
    public static string[] Pipe(string? s, int max = 8) =>
        (s ?? "").Split('|', max).Select(p => p.Trim()).ToArray();

    /// <summary>Removes the indentation every line shares, so a block can be indented in the source.</summary>
    public static string Dedent(string s)
    {
        var lines = Lines(s).Split('\n');
        int indent = lines.Where(l => l.Trim().Length > 0).Select(l => l.Length - l.TrimStart().Length).DefaultIfEmpty(0).Min();
        return string.Join("\n", lines.Select(l => l.Length >= indent ? l[indent..] : l.TrimStart()));
    }

    /// <summary>Trims blank lines at both ends but keeps the indentation of the first line.</summary>
    public static string Trim(string s)
    {
        var lines = Lines(s).Split('\n').ToList();
        while (lines.Count > 0 && lines[0].Trim().Length == 0) lines.RemoveAt(0);
        while (lines.Count > 0 && lines[^1].Trim().Length == 0) lines.RemoveAt(lines.Count - 1);
        return Dedent(string.Join("\n", lines));
    }

    /// <summary>A code block: highlighted at build time when a language is named, never touched by site.js.</summary>
    public static string Code(string text, string? lang = null) =>
        $"<pre class=\"blk-code\"><code class=\"language-{Esc(lang ?? "plaintext")}\">{Esc(Trim(text))}</code></pre>";

    /// <summary>A facts list in the house style: &lt;dl class="facts ..."&gt;.</summary>
    public static string Dl(IEnumerable<(string Key, string Value)> facts, string cls = "facts") =>
        $"<dl class=\"{cls}\">" + string.Concat(facts.Select(f => $"<div><dt>{Esc(f.Key)}</dt><dd>{Inline(f.Value)}</dd></div>")) + "</dl>";

    /// <summary>A small copy button; site.js copies the text of the element with the given id.</summary>
    public static string CopyButton(IDocument doc, string targetId) =>
        $"<button type=\"button\" class=\"blk-copy\" data-copy=\"{targetId}\" hidden>{T(doc, "js.copy")}</button>";

    private static int _ids;
    public static string Id(string prefix) => $"{prefix}-{Interlocked.Increment(ref _ids)}";

    /// <summary>A stable number from a string, for colours and tilts that differ per item but never per build.</summary>
    public static int Hash(string s)
    {
        unchecked
        {
            int h = 23;
            foreach (char c in s) h = h * 31 + c;
            return Math.Abs(h);
        }
    }

    public static string Num(double d) => d.ToString("0.##", CultureInfo.InvariantCulture);

    public static bool TryNum(string s, out double d) =>
        double.TryParse(s.Replace(",", "").TrimEnd('%', 'x', '×').Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out d);

    /// <summary>An optional link around some HTML.</summary>
    public static string Link(string? href, string inner, string? cls = null) =>
        string.IsNullOrEmpty(href) ? inner : $"<a href=\"{Esc(href)}\"{(cls is null ? "" : $" class=\"{cls}\"")}>{inner}</a>";

    public static string Icon(string id, string cls = "i") => $"<svg class=\"{cls}\" aria-hidden=\"true\"><use href=\"#{id}\"/></svg>";
}

/// <summary>Base for every block: parses the arguments, wraps the result on one line.</summary>
public abstract class Block : SyncShortcode
{
    public override ShortcodeResult Execute(KeyValuePair<string, string>[] args, string content, IDocument document, IExecutionContext context) =>
        Kit.NoBlankLines(Render(new BlockArgs(args), content ?? "", document));

    protected abstract string Render(BlockArgs a, string content, IDocument doc);
}
