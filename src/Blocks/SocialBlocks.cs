using System.Text;
using Statiq.Common;

namespace Site.Blocks;

/// <summary>
/// Social posts and comment threads, drawn as static HTML (no embed scripts, nothing
/// loads from the network). Quote real posts only with the author's permission or when
/// they are public, and link to the original with link="...".
/// </summary>
public static class Social
{
    public sealed record Platform(string Key, string Name, string Icon, string Layout);

    public static readonly IReadOnlyDictionary<string, Platform> Platforms = new Dictionary<string, Platform>
    {
        ["x"] = new("x", "X", "b-x", "micro"),
        ["twitter"] = new("x", "X", "b-x", "micro"),
        ["threads"] = new("threads", "Threads", "b-threads", "micro"),
        ["bluesky"] = new("bluesky", "Bluesky", "b-bluesky", "micro"),
        ["mastodon"] = new("mastodon", "Mastodon", "b-mastodon", "micro"),
        ["facebook"] = new("facebook", "Facebook", "b-facebook", "feed"),
        ["linkedin"] = new("linkedin", "LinkedIn", "b-linkedin", "feed"),
        ["reddit"] = new("reddit", "Reddit", "b-reddit", "reddit"),
        ["instagram"] = new("instagram", "Instagram", "b-instagram", "photo"),
        ["youtube"] = new("youtube", "YouTube", "b-youtube", "thread"),
        ["github"] = new("github", "GitHub", "b-github", "thread"),
        ["hackernews"] = new("hackernews", "Hacker News", "b-ycombinator", "thread"),
        ["devto"] = new("devto", "DEV", "b-devdotto", "thread"),
        ["discord"] = new("discord", "Discord", "b-discord", "thread"),
        ["stackoverflow"] = new("stackoverflow", "Stack Overflow", "b-stackoverflow", "thread"),
        ["blog"] = new("blog", "", "i-chat", "thread"),
    };

    public static Platform Find(string? key) =>
        Platforms.TryGetValue((key ?? "blog").ToLowerInvariant(), out var p) ? p : Platforms["blog"];

    /// <summary>An avatar: the picture if given, else the first letter on a colour from the name.</summary>
    public static string Avatar(string? img, string name, string cls = "so-avatar") =>
        string.IsNullOrEmpty(img)
            ? $"<span class=\"{cls} so-avatar--letter\" style=\"--h:{Media.Hue(name)}\" aria-hidden=\"true\">{Kit.Esc(name.Length > 0 ? name[..1].ToUpperInvariant() : "?")}</span>"
            : $"<img class=\"{cls}\" src=\"{Kit.Esc(img)}\" alt=\"\" loading=\"lazy\">";

    /// <summary>"1200" → "1.2K"; anything that isn't a plain number is shown as written.</summary>
    public static string Count(string? v)
    {
        if (string.IsNullOrEmpty(v) || !double.TryParse(v, System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out double n)) return Kit.Esc(v);
        return n >= 1_000_000 ? Kit.Num(Math.Round(n / 100_000) / 10) + "M" : n >= 10_000 ? Kit.Num(Math.Round(n / 1000)) + "K" : n >= 1000 ? Kit.Num(Math.Round(n / 100) / 10) + "K" : Kit.Num(n);
    }

    public static string Stat(string icon, string? value, string label) =>
        string.IsNullOrEmpty(value) ? "" : $"<span class=\"so-stat\" title=\"{Kit.Esc(label)}\">{Kit.Icon(icon)}<span>{Count(value)}</span><span class=\"sr\"> {Kit.Esc(label)}</span></span>";

    public static string Verified(bool on, string label) =>
        on ? $"<svg class=\"so-check\" viewBox=\"0 0 24 24\" aria-label=\"{Kit.Esc(label)}\"><path d=\"M12 2l2.4 2.1 3.2-.4.9 3.1 2.9 1.5-1 3.1 1 3.1-2.9 1.5-.9 3.1-3.2-.4L12 22l-2.4-2.1-3.2.4-.9-3.1-2.9-1.5 1-3.1-1-3.1 2.9-1.5.9-3.1 3.2.4z\"/><path d=\"m8.5 12 2.5 2.5 4.5-5\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\"/></svg>" : "";
}

/// <summary>
/// &lt;?! social platform="x" name="Hasib" handle="@hasib" date="4 Mar 2026" likes=120 reposts=14 replies=8 views=9800 link="..." ?&gt;
/// The post, in Markdown.
/// &lt;?!/ social ?&gt;
/// Also: avatar, image, alt, verified="true", role (LinkedIn headline), title and sub (Reddit), score, comments.
/// platform: x, threads, bluesky, mastodon, facebook, linkedin, reddit, instagram.
/// </summary>
public sealed class SocialShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var p = Social.Find(a.Get("platform", 0));
        string name = a.Get("name", doc.GetString("Author", ""));
        string handle = a.Get("handle", "");
        string date = a.Get("date", "");
        string link = a.Get("link", "");
        string body = Kit.Prose(content);
        string? image = a.Get("image");
        string img = image is null ? "" : $"<img class=\"so-media\" src=\"{Kit.Esc(image)}\" alt=\"{Kit.Esc(a.Get("alt", ""))}\" loading=\"lazy\">";
        string brand = $"<span class=\"so-brand\" title=\"{Kit.Esc(p.Name)}\">{Kit.Icon(p.Icon, "m")}</span>";
        string when = Kit.Link(link.Length > 0 ? link : null, Kit.Esc(date), "so-date");
        var sb = new StringBuilder($"<div class=\"blk blk-social so--{p.Key} so-layout--{p.Layout}\">");

        switch (p.Layout)
        {
            case "reddit":
                sb.Append($"<div class=\"rd-votes\" aria-label=\"{Kit.T(doc, "block.score")}\">{Kit.Icon("i-up")}<b>{Social.Count(a.Get("score", a.Get("likes", "")))}</b>{Kit.Icon("i-up", "i rd-down")}</div><div class=\"rd-main\">");
                sb.Append($"<p class=\"rd-meta\">{brand}<b>r/{Kit.Esc(a.Get("sub", "programming"))}</b><span>· u/{Kit.Esc(handle.Length > 0 ? handle.TrimStart('@').Replace("u/", "") : name)}</span><span>· {when}</span></p>");
                if (a.Get("title") is { } title) sb.Append($"<p class=\"rd-title\">{Kit.Esc(title)}</p>");
                sb.Append($"<div class=\"so-text blk-prose\">{body}</div>{img}");
                sb.Append($"<p class=\"so-actions\">{Social.Stat("i-chat", a.Get("comments", a.Get("replies", "")), Kit.T(doc, "block.comments"))}{Social.Stat("i-share", a.Get("shares"), Kit.T(doc, "block.shares"))}</p></div>");
                break;

            case "photo":
                sb.Append($"<div class=\"so-head\">{Social.Avatar(a.Get("avatar"), name)}<b>{Kit.Esc(handle.Length > 0 ? handle.TrimStart('@') : name)}</b>{Social.Verified(a.Get("verified") == "true", Kit.T(doc, "block.verified"))}{brand}</div>");
                sb.Append(image is null ? $"<div class=\"so-media so-media--empty\" style=\"--h:{Media.Hue(name + content)}\"></div>" : img);
                sb.Append($"<p class=\"so-actions\">{Social.Stat("i-heart", a.Get("likes"), Kit.T(doc, "block.likes"))}{Social.Stat("i-chat", a.Get("comments", a.Get("replies", "")), Kit.T(doc, "block.comments"))}<span class=\"so-save\">{Kit.Icon("i-bookmark")}</span></p>");
                sb.Append($"<div class=\"so-text blk-prose\"><b>{Kit.Esc(handle.Length > 0 ? handle.TrimStart('@') : name)}</b> {Kit.Inline(content)}</div><p class=\"so-foot\">{when}</p>");
                break;

            case "feed":
                sb.Append($"<div class=\"so-head\">{Social.Avatar(a.Get("avatar"), name)}<div class=\"so-who\"><b>{Kit.Esc(name)}{Social.Verified(a.Get("verified") == "true", Kit.T(doc, "block.verified"))}</b>");
                if (a.Get("role") is { } role) sb.Append($"<span class=\"so-role\">{Kit.Esc(role)}</span>");
                sb.Append($"<span class=\"so-sub\">{when}</span></div>{brand}</div>");
                sb.Append($"<div class=\"so-text blk-prose\">{body}</div>{img}");
                string likes = a.Get("likes", ""), comments = a.Get("comments", a.Get("replies", "")), shares = a.Get("reposts", a.Get("shares", ""));
                sb.Append("<p class=\"so-counts\">");
                if (likes.Length > 0) sb.Append($"<span class=\"so-reacts\" aria-hidden=\"true\"><i class=\"r-like\">👍</i><i class=\"r-love\">❤</i></span><span>{Social.Count(likes)}</span>");
                sb.Append("<span class=\"so-right\">");
                if (comments.Length > 0) sb.Append($"<span>{Social.Count(comments)} {Kit.T(doc, "block.comments")}</span>");
                if (shares.Length > 0) sb.Append($"<span>{Social.Count(shares)} {(p.Key == "linkedin" ? Kit.T(doc, "block.reposts") : Kit.T(doc, "block.shares"))}</span>");
                sb.Append("</span></p>");
                sb.Append($"<p class=\"so-bar\" aria-hidden=\"true\"><span>{Kit.Icon("i-heart")}{Kit.T(doc, "block.like")}</span><span>{Kit.Icon("i-chat")}{Kit.T(doc, "block.comment")}</span><span>{Kit.Icon(p.Key == "linkedin" ? "i-repeat" : "i-share")}{(p.Key == "linkedin" ? Kit.T(doc, "block.repost") : Kit.T(doc, "block.share"))}</span></p>");
                break;

            default: // micro: X, Threads, Bluesky, Mastodon
                sb.Append($"<div class=\"so-head\">{Social.Avatar(a.Get("avatar"), name)}<div class=\"so-who\"><b>{Kit.Esc(name)}{Social.Verified(a.Get("verified") == "true", Kit.T(doc, "block.verified"))}</b><span class=\"so-sub\">{Kit.Esc(handle)}</span></div>{brand}</div>");
                sb.Append($"<div class=\"so-text blk-prose\">{body}</div>{img}");
                sb.Append($"<p class=\"so-foot\">{when}</p>");
                sb.Append($"<p class=\"so-actions\">{Social.Stat("i-chat", a.Get("replies"), Kit.T(doc, "block.replies"))}{Social.Stat("i-repeat", a.Get("reposts"), Kit.T(doc, "block.reposts"))}{Social.Stat("i-heart", a.Get("likes"), Kit.T(doc, "block.likes"))}{Social.Stat("i-eye", a.Get("views"), Kit.T(doc, "block.views"))}</p>");
                break;
        }
        return sb.Append("</div>").ToString();
    }
}

/// <summary>
/// A comment thread. Each "@ " line starts a comment: name | when | score | flags.
/// Put ">" before the name for a reply, ">>" for a reply to a reply.
/// &lt;?! comments platform="youtube" title="12 comments" ?&gt;
/// @ Rahim | 2 days ago | 34
/// Great explanation.
/// @ > S M Hasib Hasnain | 1 day ago | 5 | author
/// Thank you!
/// &lt;?!/ comments ?&gt;
/// Flags: author (marks the post's author), pinned, accepted (a green tick, for an answer).
/// platform: youtube, reddit, github, hackernews, facebook, devto, discord, stackoverflow, blog.
/// </summary>
public sealed class CommentsShortcode : Block
{
    protected override string Render(BlockArgs a, string content, IDocument doc)
    {
        var p = Social.Find(a.Get("platform", 0));
        var sb = new StringBuilder($"<div class=\"blk blk-comments so--{p.Key}\">");
        sb.Append($"<p class=\"cm-top\">{(p.Name.Length > 0 ? Kit.Icon(p.Icon, "m") : "")}<span>{Kit.Esc(a.Get("title", Kit.T(doc, "block.comments-label")))}</span></p><ol class=\"cm-list\">");
        foreach (var s in Kit.Sections(content).Where(s => s.Head is not null))
        {
            string head = s.Head!;
            int depth = 0;
            while (depth < head.Length && head[depth] == '>') depth++;
            var f = Kit.Pipe(head[depth..], 6);
            string name = f[0];
            var flags = f.Skip(3).SelectMany(x => x.Split(' ', ',')).Select(x => x.Trim().ToLowerInvariant()).ToHashSet();
            bool author = flags.Contains("author") || flags.Contains("op");
            string score = f.ElementAtOrDefault(2) ?? "";
            string scoreHtml = score.Length == 0 ? "" : p.Key switch
            {
                "reddit" or "hackernews" or "stackoverflow" => $"<span class=\"cm-score\">{Kit.Icon("i-up")}{Social.Count(score)}</span>",
                _ => $"<span class=\"cm-score\">{Kit.Icon("i-heart")}{Social.Count(score)}</span>",
            };
            sb.Append($"<li class=\"cm d{Math.Min(depth, 4)}{(author ? " is-author" : "")}{(flags.Contains("accepted") ? " is-accepted" : "")}\">");
            sb.Append(Social.Avatar(null, name, "so-avatar cm-avatar"));
            sb.Append($"<div class=\"cm-main\"><p class=\"cm-head\"><b>{Kit.Esc(name)}</b>");
            if (author) sb.Append($"<span class=\"cm-badge\">{Kit.T(doc, "block.author")}</span>");
            if (flags.Contains("pinned")) sb.Append($"<span class=\"cm-pin\">{Kit.Icon("i-pin")}{Kit.T(doc, "block.pinned")}</span>");
            if (flags.Contains("accepted")) sb.Append($"<span class=\"cm-ok\">✓ {Kit.T(doc, "block.accepted")}</span>");
            sb.Append($"<span class=\"cm-when\">{Kit.Esc(f.ElementAtOrDefault(1) ?? "")}</span></p>");
            sb.Append($"<div class=\"cm-text blk-prose\">{Kit.Prose(s.Body)}</div>");
            sb.Append($"<p class=\"cm-foot\">{scoreHtml}<span class=\"cm-reply\">{Kit.T(doc, "block.reply")}</span></p></div></li>");
        }
        return sb.Append("</ol></div>").ToString();
    }
}
