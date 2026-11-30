using System.Text;
using Statiq.Common;

namespace Site.Blocks;

/// <summary>
/// Cards for things outside code: films, books, music, places, certificates, events, apps, games.
/// Every one takes an optional image; without one it draws a typographic stand-in whose colour
/// comes from the title, so each card looks different and stays the same build after build.
/// The text between the tags is your note on it (Markdown).
/// </summary>
public static class Media
{
    /// <summary>A hue from the title, for the stand-in cover.</summary>
    public static int Hue(string title) => Kit.Hash(title) % 360;

    public static string Cover(string? image, string title, string sub, string cls, string alt = "") =>
        string.IsNullOrEmpty(image)
            ? $"<div class=\"{cls} md-standin\" style=\"--h:{Hue(title)}\" aria-hidden=\"true\"><span class=\"md-standin-t\">{Kit.Esc(title)}</span>{(sub.Length > 0 ? $"<span class=\"md-standin-s\">{Kit.Esc(sub)}</span>" : "")}</div>"
            : $"<img class=\"{cls}\" src=\"{Kit.Esc(image)}\" alt=\"{Kit.Esc(alt.Length > 0 ? alt : title)}\" loading=\"lazy\">";

    /// <summary>"4/5", "4.5" or "8/10" as filled and empty stars (always out of five).</summary>
    public static string Stars(string? rating, IDocument doc)
    {
        if (string.IsNullOrEmpty(rating)) return "";
        var p = rating.Split('/');
        if (!Kit.TryNum(p[0], out double v)) return "";
        double outOf = p.Length > 1 && Kit.TryNum(p[1], out double o) && o > 0 ? o : 5;
        double five = Math.Round(v / outOf * 5 * 2) / 2;
        var sb = new StringBuilder($"<span class=\"md-stars\" role=\"img\" aria-label=\"{Kit.Esc(rating)} {Kit.T(doc, "stars", "তারা")}\">");
        for (int i = 1; i <= 5; i++) sb.Append(five >= i ? "<i class=\"on\">★</i>" : five >= i - 0.5 ? "<i class=\"half\">★</i>" : "<i>★</i>");
        return sb.Append("</span>").ToString();
    }

    public static string Meta(params string?[] bits) =>
        string.Join("<span class=\"md-dot\" aria-hidden=\"true\">·</span>", bits.Where(b => !string.IsNullOrWhiteSpace(b)).Select(b => $"<span>{Kit.Esc(b)}</span>"));

    public static string Note(string content) =>
        content.Trim().Length == 0 ? "" : $"<div class=\"md-note blk-prose\">{Kit.Prose(content)}</div>";
}

/// <summary>
/// &lt;?! movie title="Aynabaji" year=2016 director="Amitabh Reza Chowdhury" runtime="147 min"
///     genre="Thriller" poster="/assets/films/aynabaji.jpg" rating="4.5/5" kind="film" watched="Mar 2026" link="..." ?&gt;
/// What stayed with me. &lt;?!/ movie ?&gt;
/// kind: film, series, anime, documentary or short.
/// </summary>
public sealed class MovieShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string title = a.Get("title", 0) ?? "";
        string kind = a.Get("kind", "film");
        string kindLabel = kind switch
        {
            "series" => Kit.T(doc, "series", "সিরিজ"),
            "anime" => "anime",
            "documentary" => Kit.T(doc, "documentary", "ডকুমেন্টারি"),
            "short" => Kit.T(doc, "short film", "শর্ট ফিল্ম"),
            _ => Kit.T(doc, "film", "সিনেমা"),
        };
        var sb = new StringBuilder($"<div class=\"blk blk-movie\" style=\"--h:{Media.Hue(title)}\">");
        sb.Append($"<div class=\"mv-poster-wrap\">{Media.Cover(a.Get("poster"), title, a.Get("year", ""), "mv-poster")}</div>");
        sb.Append($"<div class=\"mv-info\"><p class=\"mv-kind\"><span class=\"mv-ticket\">{Kit.Esc(kindLabel)}</span>{(a.Get("watched") is { } w ? $"<span class=\"mv-watched\">{Kit.T(doc, "watched", "দেখেছি")} {Kit.Esc(w)}</span>" : "")}</p>");
        sb.Append($"<p class=\"mv-title\">{Kit.Link(a.Get("link"), Kit.Esc(title))}</p>");
        sb.Append($"<p class=\"md-meta\">{Media.Meta(a.Get("year"), a.Get("runtime"), a.Get("genre"), a.Get("seasons"))}</p>");
        if (a.Get("director") is { } dir) sb.Append($"<p class=\"mv-credit\"><span>{Kit.T(doc, "directed by", "পরিচালনা")}</span> {Kit.Esc(dir)}</p>");
        if (a.Get("cast") is { } cast) sb.Append($"<p class=\"mv-credit\"><span>{Kit.T(doc, "with", "অভিনয়ে")}</span> {Kit.Esc(cast)}</p>");
        sb.Append(Media.Stars(a.Get("rating"), doc));
        sb.Append(Media.Note(content));
        return sb.Append("</div></div>").ToString();
    }
}

/// <summary>
/// &lt;?! book title="Clean Architecture" author="Robert C. Martin" year=2017 cover="..." status="reading" rating="4/5" pages=432 ?&gt;
/// The one idea I kept. &lt;?!/ book ?&gt;  status: reading, read, want, dropped.
/// </summary>
public sealed class BookShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string title = a.Get("title", 0) ?? "";
        string status = a.Get("status", "read");
        string statusLabel = status switch
        {
            "reading" => Kit.T(doc, "reading now", "পড়ছি"),
            "want" => Kit.T(doc, "want to read", "পড়তে চাই"),
            "dropped" => Kit.T(doc, "put down", "রেখে দিয়েছি"),
            _ => Kit.T(doc, "read", "পড়া শেষ"),
        };
        var sb = new StringBuilder("<div class=\"blk blk-book\">");
        sb.Append($"<div class=\"bk-cover-wrap\">{Media.Cover(a.Get("cover"), title, a.Get("author", ""), "bk-cover")}</div><div class=\"bk-info\">");
        sb.Append($"<p class=\"bk-status bk-status--{Kit.Esc(status)}\">{Kit.Esc(statusLabel)}</p>");
        sb.Append($"<p class=\"bk-title\">{Kit.Link(a.Get("link"), Kit.Esc(title))}</p>");
        sb.Append($"<p class=\"md-meta\">{Media.Meta(a.Get("author"), a.Get("year"), a.Get("pages") is { } pg ? pg + " " + Kit.T(doc, "pages", "পৃষ্ঠা") : null)}</p>");
        if (a.Number("progress") is { } prog) sb.Append($"<p class=\"bk-progress\"><span style=\"width:{Kit.Num(Math.Clamp(prog, 0, 100))}%\"></span><em>{Kit.Num(prog)}%</em></p>");
        sb.Append(Media.Stars(a.Get("rating"), doc));
        sb.Append(Media.Note(content));
        return sb.Append("</div></div>").ToString();
    }
}

/// <summary>
/// A record on a turntable. &lt;?! album title="..." artist="..." year=1999 cover="..." track="the one song" link="..." ?&gt; note &lt;?!/ album ?&gt;
/// </summary>
public sealed class AlbumShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string title = a.Get("title", 0) ?? "";
        var sb = new StringBuilder($"<div class=\"blk blk-album\" style=\"--h:{Media.Hue(title)}\">");
        sb.Append($"<div class=\"al-deck\"><div class=\"al-vinyl\" aria-hidden=\"true\"><span class=\"al-label\"></span></div>{Media.Cover(a.Get("cover"), title, a.Get("artist", ""), "al-cover")}</div>");
        sb.Append($"<div class=\"al-info\"><p class=\"al-now\">{Kit.T(doc, "on repeat", "বারবার শুনছি")}</p><p class=\"al-title\">{Kit.Link(a.Get("link"), Kit.Esc(title))}</p>");
        sb.Append($"<p class=\"md-meta\">{Media.Meta(a.Get("artist"), a.Get("year"), a.Get("genre"))}</p>");
        if (a.Get("track") is { } track) sb.Append($"<p class=\"al-track\"><span aria-hidden=\"true\">♪</span> {Kit.Esc(track)}</p>");
        sb.Append(Media.Note(content));
        return sb.Append("</div></div>").ToString();
    }
}

/// <summary>&lt;?! podcast show="..." episode="..." host="..." length="52 min" link="..." cover="..." ?&gt; note &lt;?!/ podcast ?&gt;</summary>
public sealed class PodcastShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string show = a.Get("show", 0) ?? "";
        var sb = new StringBuilder($"<div class=\"blk blk-podcast\" style=\"--h:{Media.Hue(show)}\">");
        sb.Append($"{Media.Cover(a.Get("cover"), show, "", "pc-cover")}<div class=\"pc-info\"><p class=\"pc-show\">{Kit.Esc(show)}</p>");
        sb.Append($"<p class=\"pc-ep\">{Kit.Link(a.Get("link"), Kit.Esc(a.Get("episode", "")))}</p>");
        sb.Append("<p class=\"pc-wave\" aria-hidden=\"true\">");
        int seed = Kit.Hash(show + a.Get("episode", ""));
        for (int i = 0; i < 48; i++) sb.Append($"<i style=\"height:{Math.Min(100, 18 + ((seed >> (i % 24)) & 7) * 9 + i * 37 % 19)}%\"></i>");
        sb.Append("</p>");
        sb.Append($"<p class=\"md-meta\">{Media.Meta(a.Get("host"), a.Get("length"), a.Get("date"))}</p>");
        sb.Append(Media.Note(content));
        return sb.Append("</div></div>").ToString();
    }
}

/// <summary>
/// A postcard. &lt;?! place name="Nilgiri" where="Bandarban, Bangladesh" date="Aug 2026" photo="/assets/x.jpg" map="https://maps..." ?&gt;
/// The message on the back. &lt;?!/ place ?&gt;
/// </summary>
public sealed class PlaceShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string name = a.Get("name", 0) ?? "";
        var sb = new StringBuilder($"<div class=\"blk blk-postcard\" style=\"--h:{Media.Hue(name)}\">");
        sb.Append($"<div class=\"post-front\">{Media.Cover(a.Get("photo"), name, a.Get("where", ""), "post-photo", a.Get("alt", ""))}<span class=\"post-greet\">{Kit.Esc(Kit.T(doc, "greetings from", "শুভেচ্ছা"))} <b>{Kit.Esc(name)}</b></span></div>");
        sb.Append("<div class=\"post-back\">");
        sb.Append($"<div class=\"post-msg blk-prose\">{Kit.Prose(content)}</div>");
        sb.Append($"<div class=\"post-addr\"><span class=\"post-stamp\" aria-hidden=\"true\">{Kit.Icon("i-pin")}</span><span class=\"post-mark\" aria-hidden=\"true\">{Kit.Esc(a.Get("date", ""))}</span>");
        sb.Append($"<p>{Kit.Link(a.Get("map"), Kit.Esc(a.Get("where", name)))}</p></div>");
        return sb.Append("</div></div>").ToString();
    }
}

/// <summary>
/// A certificate with a seal. &lt;?! certificate title="..." issuer="..." date="..." id="ABC-123" link="https://verify..." ?&gt; what it covered &lt;?!/ certificate ?&gt;
/// </summary>
public sealed class CertificateShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var sb = new StringBuilder("<div class=\"blk blk-cert\"><div class=\"cert-inner\">");
        sb.Append($"<p class=\"cert-kicker\">{Kit.Esc(a.Get("kind", Kit.T(doc, "certificate of completion", "সনদপত্র")))}</p>");
        sb.Append($"<p class=\"cert-title\">{Kit.Esc(a.Get("title", 0) ?? "")}</p>");
        sb.Append($"<p class=\"cert-to\">{Kit.Esc(a.Get("to", doc.GetString("Author", "")))}</p>");
        sb.Append(Media.Note(content));
        sb.Append($"<div class=\"cert-foot\"><span>{Kit.Esc(a.Get("issuer", ""))}</span><span class=\"cert-seal\" aria-hidden=\"true\">★</span><span>{Kit.Esc(a.Get("date", ""))}</span></div>");
        if (a.Get("link") is { } link) sb.Append($"<p class=\"cert-verify\"><a href=\"{Kit.Esc(link)}\">{Kit.T(doc, "verify", "যাচাই করুন")}{(a.Get("id") is { } id ? " · " + Kit.Esc(id) : "")}</a></p>");
        return sb.Append("</div></div>").ToString();
    }
}

/// <summary>
/// A ticket stub. &lt;?! event name="DIU Hackathon" date="12 Mar 2026" place="DIU" role="Backend" result="4th of 120" link="..." ?&gt; note &lt;?!/ event ?&gt;
/// </summary>
public sealed class EventShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string name = a.Get("name", 0) ?? "";
        var sb = new StringBuilder($"<div class=\"blk blk-event\" style=\"--h:{Media.Hue(name)}\"><div class=\"ev-main\">");
        sb.Append($"<p class=\"ev-kind\">{Kit.Esc(a.Get("kind", Kit.T(doc, "admit one", "প্রবেশপত্র")))}</p><p class=\"ev-name\">{Kit.Link(a.Get("link"), Kit.Esc(name))}</p>");
        sb.Append($"<p class=\"md-meta\">{Media.Meta(a.Get("date"), a.Get("place"))}</p>");
        sb.Append(Media.Note(content));
        sb.Append("</div><div class=\"ev-stub\">");
        if (a.Get("role") is { } role) sb.Append($"<p><span>{Kit.T(doc, "role", "ভূমিকা")}</span>{Kit.Esc(role)}</p>");
        if (a.Get("result") is { } res) sb.Append($"<p class=\"ev-result\"><span>{Kit.T(doc, "result", "ফলাফল")}</span>{Kit.Esc(res)}</p>");
        sb.Append($"<p class=\"ev-no\">№ {Kit.Hash(name) % 90000 + 10000}</p>");
        return sb.Append("</div></div>").ToString();
    }
}

/// <summary>&lt;?! app name="Obsidian" platform="Linux, Android" icon="/assets/icons/x.svg" link="..." price="free" ?&gt; why I use it &lt;?!/ app ?&gt;</summary>
public sealed class AppShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string name = a.Get("name", 0) ?? "";
        string icon = string.IsNullOrEmpty(a.Get("icon"))
            ? $"<span class=\"app-icon app-icon--letter\" style=\"--h:{Media.Hue(name)}\" aria-hidden=\"true\">{Kit.Esc(name.Length > 0 ? name[..1] : "?")}</span>"
            : $"<img class=\"app-icon\" src=\"{Kit.Esc(a.Get("icon"))}\" alt=\"\" loading=\"lazy\">";
        var sb = new StringBuilder($"<div class=\"blk blk-app\">{icon}<div class=\"app-info\">");
        sb.Append($"<p class=\"app-name\">{Kit.Esc(name)}</p><p class=\"md-meta\">{Media.Meta(a.Get("platform"), a.Get("category"))}</p>");
        sb.Append(Media.Note(content));
        sb.Append("</div>");
        if (a.Get("link") is { } link) sb.Append($"<a class=\"app-get\" href=\"{Kit.Esc(link)}\">{Kit.Esc(a.Get("price", Kit.T(doc, "get", "নিন")))}</a>");
        return sb.Append("</div>").ToString();
    }
}

/// <summary>&lt;?! game title="Hades" year=2020 studio="Supergiant" platform="PC" hours=60 cover="..." rating="5/5" ?&gt; note &lt;?!/ game ?&gt;</summary>
public sealed class GameShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        string title = a.Get("title", 0) ?? "";
        var sb = new StringBuilder($"<div class=\"blk blk-game\" style=\"--h:{Media.Hue(title)}\"><div class=\"gm-cart\">{Media.Cover(a.Get("cover"), title, a.Get("platform", ""), "gm-cover")}</div><div class=\"gm-info\">");
        sb.Append($"<p class=\"gm-press\">{Kit.T(doc, "press start", "শুরু")}</p><p class=\"gm-title\">{Kit.Link(a.Get("link"), Kit.Esc(title))}</p>");
        sb.Append($"<p class=\"md-meta\">{Media.Meta(a.Get("studio"), a.Get("year"), a.Get("platform"))}</p>");
        if (a.Get("hours") is { } h) sb.Append($"<p class=\"gm-hours\">⏱ {Kit.Esc(h)} {Kit.T(doc, "hours played", "ঘণ্টা খেলেছি")}</p>");
        sb.Append(Media.Stars(a.Get("rating"), doc));
        sb.Append(Media.Note(content));
        return sb.Append("</div></div>").ToString();
    }
}
