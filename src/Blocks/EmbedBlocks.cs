using System.Text;
using System.Text.RegularExpressions;
using Statiq.Common;

namespace Site.Blocks;

/// <summary>
/// Embeds that load nothing from another site until the reader presses play: the block is a
/// picture and a button; site.js swaps in the real iframe on click. Without JavaScript the
/// button is a plain link to the original.
/// </summary>
public static class Embed
{
    public static string Facade(string kind, string src, string fallback, string title, string ratio, string poster, string label, string? caption, string via, IDocument doc) =>
        $"<div class=\"blk blk-embed embed--{kind}\" data-embed=\"{Kit.Esc(src)}\" data-title=\"{Kit.Esc(title)}\" style=\"--ratio:{Kit.Esc(ratio)}\">"
        + $"<div class=\"embed-stage\">{poster}<a class=\"embed-go\" href=\"{Kit.Esc(fallback)}\"><span class=\"embed-play\" aria-hidden=\"true\">{Kit.Icon("i-play")}</span><span class=\"embed-label\">{Kit.Esc(label)}</span></a></div>"
        + $"<p class=\"embed-cap\">{(string.IsNullOrEmpty(caption) ? "" : $"<span>{Kit.Inline(caption)}</span>")}<span class=\"embed-via\">{Kit.Esc(Kit.T(doc, $"loads from {via} when you press play", $"চাপলে তবেই {via} থেকে লোড হবে"))} · <a href=\"{Kit.Esc(fallback)}\">{Kit.Esc(Kit.T(doc, "open", "খুলুন"))}</a></span></p></div>";
}

/// <summary>&lt;?! yt dQw4w9WgXcQ title="..." start=42 caption="..." /?&gt; — an id or any YouTube link.</summary>
/// Named "yt" because Statiq ships a "Youtube" shortcode (a plain iframe that loads at once).
public sealed class YtShortcode : Block
{
    private static readonly Regex Id = new(@"(?:v=|youtu\.be/|embed/|shorts/)([\w-]{11})|^([\w-]{11})$");

    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string raw = a.Get("id", 0) ?? a.Get("url") ?? "";
        var m = Id.Match(raw);
        string id = m.Success ? (m.Groups[1].Success ? m.Groups[1].Value : m.Groups[2].Value) : raw;
        string title = a.Get("title", "YouTube video");
        string start = a.Get("start", "");
        string src = $"https://www.youtube-nocookie.com/embed/{id}?autoplay=1{(start.Length > 0 ? "&start=" + start : "")}";
        string watch = $"https://www.youtube.com/watch?v={id}{(start.Length > 0 ? "&t=" + start + "s" : "")}";
        string poster = $"<img class=\"embed-poster\" src=\"https://i.ytimg.com/vi/{Kit.Esc(id)}/hqdefault.jpg\" alt=\"\" loading=\"lazy\">";
        return Embed.Facade("youtube", src, watch, title, a.Get("ratio", "16 / 9"), poster, title, a.Get("caption"), "YouTube", doc);
    }
}

/// <summary>&lt;?! spotify https://open.spotify.com/track/... title="..." /?&gt; — a track, album, playlist, episode or show.</summary>
public sealed class SpotifyShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string url = a.Get("url", 0) ?? "";
        var m = Regex.Match(url, @"open\.spotify\.com/(?:intl-\w+/)?(track|album|playlist|episode|show)/(\w+)");
        string kind = m.Success ? m.Groups[1].Value : "track";
        string src = m.Success ? $"https://open.spotify.com/embed/{kind}/{m.Groups[2].Value}?autoplay=1" : url;
        string title = a.Get("title", "Spotify");
        string tall = kind is "track" or "episode" ? "5 / 1" : "5 / 3";
        string poster = $"<div class=\"embed-poster spotify-poster\" aria-hidden=\"true\">{Kit.Icon("b-spotify", "m")}<span class=\"sp-text\"><b>{Kit.Esc(title)}</b><span>{Kit.Esc(a.Get("artist", kind))}</span></span></div>";
        return Embed.Facade("spotify", src, url, title, a.Get("ratio", tall), poster, title, a.Get("caption"), "Spotify", doc);
    }
}

/// <summary>
/// &lt;?! map q="Nilgiri, Bandarban" /?&gt; or &lt;?! map lat=21.9 lon=92.3 zoom=13 title="..." /?&gt;
/// A place search opens Google Maps; coordinates use OpenStreetMap.
/// </summary>
public sealed class MapShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string title = a.Get("title", a.Get("q", 0) ?? "Map");
        string src, open, via;
        if (a.Number("lat") is { } lat && a.Number("lon") is { } lon)
        {
            double z = a.Number("zoom") ?? 13, d = 0.6 / Math.Pow(2, z - 8);
            string bbox = $"{Kit.Num(lon - d)},{Kit.Num(lat - d / 2)},{Kit.Num(lon + d)},{Kit.Num(lat + d / 2)}";
            src = $"https://www.openstreetmap.org/export/embed.html?bbox={bbox}&layer=mapnik&marker={Kit.Num(lat)},{Kit.Num(lon)}";
            open = $"https://www.openstreetmap.org/?mlat={Kit.Num(lat)}&mlon={Kit.Num(lon)}#map={Kit.Num(z)}/{Kit.Num(lat)}/{Kit.Num(lon)}";
            via = "OpenStreetMap";
        }
        else
        {
            string q = Uri.EscapeDataString(a.Get("q", 0) ?? title);
            src = $"https://maps.google.com/maps?q={q}&z={Kit.Num(a.Number("zoom") ?? 13)}&output=embed";
            open = $"https://www.google.com/maps/search/?api=1&query={q}";
            via = "Google Maps";
        }
        string poster = $"<div class=\"embed-poster map-poster\" aria-hidden=\"true\"><span class=\"map-pin\">{Kit.Icon("i-pin")}</span></div>";
        return Embed.Facade("map", src, open, title, a.Get("ratio", "16 / 9"), poster, title, a.Get("caption"), via, doc);
    }
}

/// <summary>&lt;?! pen user="someone" id="abcdef" title="..." tab="result" /?&gt;</summary>
/// Named "pen" because Statiq ships a "CodePen" shortcode (its script loads at once).
public sealed class PenShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string user = a.Get("user", 0) ?? "", id = a.Get("id", 1) ?? "";
        string title = a.Get("title", "CodePen");
        string poster = $"<div class=\"embed-poster code-poster\" aria-hidden=\"true\">{Kit.Icon("b-codepen", "m")}<code>&lt;/&gt;</code></div>";
        return Embed.Facade("codepen", $"https://codepen.io/{user}/embed/{id}?default-tab={a.Get("tab", "result")}", $"https://codepen.io/{user}/pen/{id}",
            title, a.Get("ratio", "16 / 10"), poster, title, a.Get("caption"), "CodePen", doc);
    }
}

/// <summary>&lt;?! figma https://www.figma.com/file/... title="..." /?&gt;</summary>
public sealed class FigmaShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string url = a.Get("url", 0) ?? "";
        string title = a.Get("title", "Figma");
        string poster = $"<div class=\"embed-poster figma-poster\" aria-hidden=\"true\">{Kit.Icon("b-figma", "m")}</div>";
        return Embed.Facade("figma", $"https://www.figma.com/embed?embed_host=share&url={Uri.EscapeDataString(url)}", url, title, a.Get("ratio", "16 / 10"), poster, title, a.Get("caption"), "Figma", doc);
    }
}

/// <summary>&lt;?! frame src="https://..." title="..." ratio="4 / 3" via="the demo site" /?&gt; — any other page, loaded on click.</summary>
public sealed class FrameShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string src = a.Get("src", 0) ?? "";
        string title = a.Get("title", src);
        string host = Uri.TryCreate(src, UriKind.Absolute, out var u) ? u.Host : src;
        string poster = $"<div class=\"embed-poster frame-poster\" aria-hidden=\"true\"><span class=\"dots\"><i></i><i></i><i></i></span><code>{Kit.Esc(host)}</code></div>";
        return Embed.Facade("frame", src, src, title, a.Get("ratio", "16 / 10"), poster, title, a.Get("caption"), a.Get("via", host), doc);
    }
}

/// <summary>&lt;?! video /assets/demo.mp4 poster="/assets/demo.jpg" caption="..." /?&gt; — a video file from this site.</summary>
public sealed class VideoShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string src = a.Get("src", 0) ?? "";
        string poster = a.Get("poster") is { } p ? $" poster=\"{Kit.Esc(p)}\"" : "";
        string flags = a.Get("loop") == "true" ? " loop muted autoplay playsinline" : " controls";
        return $"<div class=\"blk blk-video\"><video src=\"{Kit.Esc(src)}\"{poster}{flags} preload=\"metadata\"></video>"
            + (a.Get("caption") is { } c ? $"<p class=\"embed-cap\"><span>{Kit.Inline(c)}</span></p>" : "") + "</div>";
    }
}

/// <summary>&lt;?! audio /assets/voice-note.mp3 title="..." by="..." /?&gt; — a sound file from this site, as a cassette.</summary>
public sealed class AudioShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string title = a.Get("title", Kit.T(doc, "Listen", "শুনুন"));
        return $"<div class=\"blk blk-audio\" style=\"--h:{Media.Hue(title)}\"><div class=\"tape\" aria-hidden=\"true\"><i></i><i></i></div><div class=\"audio-main\"><p class=\"audio-title\">{Kit.Esc(title)}</p>"
            + (a.Get("by") is { } by ? $"<p class=\"md-meta\">{Kit.Esc(by)}</p>" : "")
            + $"<audio src=\"{Kit.Esc(a.Get("src", 0) ?? "")}\" controls preload=\"none\"></audio></div></div>";
    }
}

/// <summary>&lt;?! pdf /assets/cv.pdf title="My CV" pages=2 /?&gt; — a PDF from this site, with a download button.</summary>
public sealed class PdfShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string src = a.Get("src", 0) ?? "";
        string title = a.Get("title", src.Split('/').Last());
        return $"<div class=\"blk blk-pdf\"><div class=\"pdf-bar\"><span class=\"pdf-tag\">PDF</span><span class=\"pdf-title\">{Kit.Esc(title)}</span>"
            + (a.Get("pages") is { } pg ? $"<span class=\"pdf-pages\">{Kit.Esc(pg)} {Kit.T(doc, "pages", "পৃষ্ঠা")}</span>" : "")
            + $"<a class=\"pdf-dl\" href=\"{Kit.Esc(src)}\" download>{Kit.Icon("i-download")}{Kit.T(doc, "Download", "ডাউনলোড")}</a></div>"
            + $"<iframe class=\"pdf-view\" src=\"{Kit.Esc(src)}#view=FitH\" title=\"{Kit.Esc(title)}\" loading=\"lazy\"></iframe></div>";
    }
}

/// <summary>
/// A GitHub repository card. Numbers are written in, so the build never calls GitHub.
/// &lt;?! repo SMHasibHasnain/servicehub-bd lang="C#" stars=12 forks=2 topics="aspnetcore; postgresql" ?&gt; description &lt;?!/ repo ?&gt;
/// </summary>
public sealed class RepoShortcode : Block
{
    private static readonly Dictionary<string, string> LangColor = new(StringComparer.OrdinalIgnoreCase)
    {
        ["C#"] = "#178600", ["TypeScript"] = "#3178c6", ["JavaScript"] = "#f1e05a", ["Python"] = "#3572A5", ["Go"] = "#00ADD8",
        ["Rust"] = "#dea584", ["Java"] = "#b07219", ["PHP"] = "#4F5D95", ["HTML"] = "#e34c26", ["CSS"] = "#563d7c", ["Jupyter Notebook"] = "#DA5B0B",
    };

    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string repo = a.Get("repo", 0) ?? "owner/name";
        var parts = repo.Split('/', 2);
        string lang = a.Get("lang", "");
        string url = a.Get("link", $"https://github.com/{repo}");
        var sb = new StringBuilder($"<div class=\"blk blk-repo\"><p class=\"repo-name\">{Kit.Icon("b-github", "m")}<a href=\"{Kit.Esc(url)}\"><span>{Kit.Esc(parts[0])}/</span><b>{Kit.Esc(parts.ElementAtOrDefault(1) ?? "")}</b></a>");
        sb.Append($"<span class=\"repo-vis\">{Kit.Esc(a.Get("visibility", "Public"))}</span></p>");
        if (content.Trim().Length > 0) sb.Append($"<p class=\"repo-desc\">{Kit.Inline(content.Trim())}</p>");
        var topics = a.List("topics");
        if (topics.Count > 0) sb.Append("<p class=\"repo-topics\">" + string.Concat(topics.Select(t => $"<span>{Kit.Esc(t)}</span>")) + "</p>");
        sb.Append("<p class=\"repo-stats\">");
        if (lang.Length > 0) sb.Append($"<span><i class=\"repo-dot\" style=\"background:{(LangColor.TryGetValue(lang, out var c) ? c : "#8f877a")}\"></i>{Kit.Esc(lang)}</span>");
        sb.Append(Social.Stat("i-star", a.Get("stars"), "stars")).Append(Social.Stat("i-fork", a.Get("forks"), "forks"));
        if (a.Get("updated") is { } up) sb.Append($"<span>{Kit.T(doc, "updated", "আপডেট")} {Kit.Esc(up)}</span>");
        return sb.Append("</p></div>").ToString();
    }
}

/// <summary>&lt;?! linkcard https://... title="..." site="..." image="..." ?&gt; description &lt;?!/ linkcard ?&gt; — a link preview, written in.</summary>
public sealed class LinkCardShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string url = a.Get("url", 0) ?? "#";
        string host = Uri.TryCreate(url, UriKind.Absolute, out var u) ? u.Host.Replace("www.", "") : url;
        string title = a.Get("title", host);
        string img = a.Get("image") is { } i ? $"<img class=\"lc-img\" src=\"{Kit.Esc(i)}\" alt=\"\" loading=\"lazy\">" : $"<span class=\"lc-img lc-img--none\" style=\"--h:{Media.Hue(host)}\" aria-hidden=\"true\">{Kit.Icon("i-link")}</span>";
        return $"<a class=\"blk blk-linkcard\" href=\"{Kit.Esc(url)}\"><span class=\"lc-text\"><span class=\"lc-site\">{Kit.Esc(a.Get("site", host))}</span><span class=\"lc-title\">{Kit.Esc(title)}</span>"
            + (content.Trim().Length > 0 ? $"<span class=\"lc-desc\">{Kit.Esc(content.Trim())}</span>" : "") + $"<span class=\"lc-url\">{Kit.Esc(host)}</span></span>{img}</a>";
    }
}
