using System.Text;
using Statiq.Common;

namespace Site.Blocks;

/// <summary>
/// The objects a case study's fact sheet is drawn as (a browser window, a terminal, a spec
/// sheet ...). _CaseSheet.cshtml and the shortcodes below share these, so a post can use the
/// same object as a project page.
/// </summary>
public static class Objects
{
    public static string Browser(string url, string? image, string? alt, string inner) =>
        "<div class=\"sheet-browser blk\">"
        + $"<div class=\"browser-bar\"><span class=\"dots\"><i></i><i></i><i></i></span><span class=\"url\">{Kit.Esc(url.Replace("https://", "").Replace("http://", "").TrimEnd('/'))}</span></div>"
        + (string.IsNullOrEmpty(image)
            ? $"<div class=\"browser-view\">{inner}</div>"
            : $"<div class=\"browser-view browser-view--img\"><img src=\"{Kit.Esc(image)}\" alt=\"{Kit.Esc(alt ?? "")}\" loading=\"lazy\"></div>")
        + "</div>";

    /// <summary>
    /// Lines starting "$ " are commands, "# " comments; everything else is output. With dimKeys,
    /// a "# key: value" comment dims only "# key:" (the case study's facts).
    /// </summary>
    public static string Terminal(string title, string text, bool cursor = true, bool dimKeys = false)
    {
        var sb = new StringBuilder();
        foreach (string line in Kit.Trim(text).Split('\n'))
        {
            if (line.StartsWith("$ ")) sb.Append($"<span class=\"pr\">$</span> {Kit.Esc(line[2..])}\n");
            else if (line.StartsWith("# ") && dimKeys && line.IndexOf(": ", StringComparison.Ordinal) is > 0 and var c)
                sb.Append($"<span class=\"dim\">{Kit.Esc(line[..(c + 1)])}</span> {Kit.Esc(line[(c + 2)..])}\n");
            else if (line.StartsWith("# ")) sb.Append($"<span class=\"dim\">{Kit.Esc(line)}</span>\n");
            else sb.Append(Kit.Esc(line)).Append('\n');
        }
        if (cursor) sb.Append("<span class=\"pr\">$</span> <span class=\"cursor\"></span>");
        return "<div class=\"sheet-term blk\">"
            + $"<div class=\"term-bar\"><span class=\"dots\"><i></i><i></i><i></i></span><span>{Kit.Esc(title)}</span></div>"
            + $"<pre class=\"term-out\">{sb.ToString().TrimEnd('\n')}</pre></div>";
    }

    public static string Spec(string head, string name, IEnumerable<(string, string)> facts, string? stamp) =>
        "<div class=\"sheet-spec blk\">"
        + $"<div class=\"spec-head\"><span>{Kit.Esc(head)}</span><span>{Kit.Esc(name)}</span></div>"
        + Kit.Dl(facts, "facts facts--spec")
        + (string.IsNullOrEmpty(stamp) ? "" : $"<span class=\"stamp stamp--pass\">✓ {Kit.Esc(stamp)}</span>")
        + "</div>";

    public static string Folder(string tab, IEnumerable<(string, string)> facts, string? quote, string? by) =>
        "<div class=\"sheet-folder blk\">"
        + $"<span class=\"folder-tab\">{Kit.Esc(tab)}</span>"
        + Kit.Dl(facts, "facts facts--form")
        + (string.IsNullOrEmpty(quote) ? "" : $"<blockquote class=\"testimonial taped\"><p>“{Kit.Esc(quote)}”</p><footer>{Kit.Esc(by)}</footer></blockquote>")
        + "</div>";

    public static string Poster(string kicker, string title, IEnumerable<(string, string)> facts, string? quote, string? by) =>
        "<div class=\"sheet-poster blk\">"
        + (kicker.Length > 0 ? $"<p class=\"poster-kicker\">{Kit.Esc(kicker)}</p>" : "")
        + $"<p class=\"poster-title\">{Kit.Esc(title)}</p>"
        + Kit.Dl(facts, "credits")
        + (string.IsNullOrEmpty(quote) ? "" : $"<blockquote class=\"laurel\"><p>“{Kit.Esc(quote)}”</p><footer>{Kit.Esc(by)}</footer></blockquote>")
        + "</div>";

    public static string Lab(IEnumerable<(string Key, string Value)> facts) =>
        "<div class=\"sheet-lab blk\">"
        + string.Concat(facts.Select(f => $"<div class=\"lab-row\"><span class=\"hand\">{Kit.Esc(f.Key.ToLowerInvariant())}</span><p>{Kit.Inline(f.Value)}</p></div>"))
        + "</div>";

    public static string PaperPage(string venue, string statusKey, string statusLabel, IEnumerable<string> authors, string me,
        string? abstractHtml, IEnumerable<(string, string)> facts, string? abstractLabel = null)
    {
        abstractLabel ??= Lang.T("block.abstract", "en");
        var sb = new StringBuilder("<div class=\"sheet-paper blk\">");
        sb.Append($"<p class=\"paper-masthead\"><span>{Kit.Esc(venue)}</span>");
        if (statusLabel.Length > 0) sb.Append($"<span class=\"paper-status paper-status--{Kit.Esc(statusKey)}\">{Kit.Esc(statusLabel)}</span>");
        sb.Append("</p>");
        var list = authors.ToList();
        if (list.Count > 0)
        {
            sb.Append("<ul class=\"paper-authors\" aria-label=\"Authors\">");
            foreach (string a in list) sb.Append(Paper.IsMe(a, me) ? $"<li><strong>{Kit.Esc(a)}</strong></li>" : $"<li>{Kit.Esc(a)}</li>");
            sb.Append("</ul>");
        }
        if (!string.IsNullOrEmpty(abstractHtml)) sb.Append($"<div class=\"paper-abstract\"><p class=\"paper-abstract-h\">{Kit.Esc(abstractLabel)}</p>{abstractHtml}</div>");
        var f = facts.ToList();
        if (f.Count > 0) sb.Append(Kit.Dl(f, "facts facts--paper"));
        return sb.Append("</div>").ToString();
    }
}

/// <summary>&lt;?! browser url="chatrabash.vercel.app" image="/assets/x.png" alt="..." ?&gt; facts or Markdown &lt;?!/ browser ?&gt;</summary>
public sealed class BrowserShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc) =>
        Objects.Browser(a.Get("url", 0) ?? "localhost", a.Get("image"), a.Get("alt"),
            Kit.LooksLikeFacts(content) ? Kit.Dl(Kit.Facts(content), "facts facts--plain") : $"<div class=\"blk-prose\">{Kit.Prose(content)}</div>");
}

/// <summary>&lt;?! terminal title="bash" ?&gt; $ command / # comment / output &lt;?!/ terminal ?&gt;</summary>
public sealed class TerminalShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc) =>
        Objects.Terminal(a.Get("title", 0) ?? Kit.T(doc, "block.terminal"), content, a.Get("cursor") != "false");
}

/// <summary>&lt;?! spec title="SPEC" name="servicehub" stamp="56/56 pass" ?&gt; facts &lt;?!/ spec ?&gt;</summary>
public sealed class SpecShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc) =>
        Objects.Spec(a.Get("title", Kit.T(doc, "block.spec")), a.Get("name", 0) ?? "", Kit.Facts(content), a.Get("stamp"));
}

/// <summary>&lt;?! folder tab="client file" quote="..." by="..." ?&gt; facts &lt;?!/ folder ?&gt;</summary>
public sealed class FolderShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc) =>
        Objects.Folder(a.Get("tab", 0) ?? Kit.T(doc, "block.file"), Kit.Facts(content), a.Get("quote"), a.Get("by"));
}

/// <summary>&lt;?! poster title="..." kicker="..." quote="..." by="..." ?&gt; credits as facts &lt;?!/ poster ?&gt;</summary>
public sealed class PosterShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc) =>
        Objects.Poster(a.Get("kicker", ""), a.Get("title", 0) ?? "", Kit.Facts(content), a.Get("quote"), a.Get("by"));
}

/// <summary>&lt;?! lab ?&gt; Question: ... / Method: ... / Finding: ... &lt;?!/ lab ?&gt;</summary>
public sealed class LabShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc) => Objects.Lab(Kit.Facts(content));
}

/// <summary>
/// &lt;?! paperpage venue="NeurIPS 2017" status="published" authors="A; B" ?&gt; abstract Markdown &lt;?!/ paperpage ?&gt;
/// Named paperpage because "paper" is the research project record.
/// </summary>
public sealed class PaperPageShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string status = a.Get("status", "");
        string label = Paper.StatusLabelFor(status, Kit.Lang(doc));
        return Objects.PaperPage(a.Get("venue", Kit.T(doc, "paper.working")), status, label, a.List("authors"),
            doc.GetString("Author", ""), Kit.Prose(content), Array.Empty<(string, string)>(), Kit.T(doc, "block.abstract"));
    }
}
