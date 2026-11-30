namespace Site;

/// <summary>
/// Share links for a page: each one is the network's own share URL, so no script or
/// tracker from any of them loads on this site. "Copy link" and the phone's own share
/// sheet are added by site.js when the browser supports them.
/// </summary>
public sealed record ShareTarget(string Key, string Label, string Icon, string Href);

public sealed record ShareModel(string Link, string Title, string Lang = "en", string? Heading = null)
{
    public string Url => Seo.Absolute(Link);

    public IReadOnlyList<ShareTarget> Targets
    {
        get
        {
            string u = Uri.EscapeDataString(Url);
            string t = Uri.EscapeDataString(Title);
            return
            [
                new("x", "X", "#b-x", $"https://x.com/intent/post?text={t}&url={u}"),
                new("facebook", "Facebook", "#b-facebook", $"https://www.facebook.com/sharer/sharer.php?u={u}"),
                new("linkedin", "LinkedIn", "#b-linkedin", $"https://www.linkedin.com/sharing/share-offsite/?url={u}"),
                new("whatsapp", "WhatsApp", "#b-whatsapp", $"https://wa.me/?text={t}%20{u}"),
                new("telegram", "Telegram", "#b-telegram", $"https://t.me/share/url?url={u}&text={t}"),
                new("reddit", "Reddit", "#b-reddit", $"https://www.reddit.com/submit?url={u}&title={t}"),
                new("email", Lang == "bn" ? "ইমেইল" : "Email", "#i-mail", $"mailto:?subject={t}&body={u}"),
            ];
        }
    }
}
