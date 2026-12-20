using System.Text.RegularExpressions;
using Statiq.Common;

namespace Site;

/// <summary>
/// Everything a layout needs to know about a piece of writing, read once from a Statiq
/// document. The folder decides the section (tech or life) and, under /bn, the language.
/// Front matter keys are documented in input/tech/_directory.yml.
/// </summary>
public sealed record Post(
    IDocument Document,
    string Title,
    string Link,
    DateTime Published,
    DateTime? Updated,
    string Lang,
    string Kind,
    string Section,
    string? TopicKey,
    string Description,
    IReadOnlyList<string> Tags,
    string? Series,
    int SeriesPart,
    string? Translation,
    bool IsTranslated,
    bool Draft,
    bool IsSample,
    string? Project,
    PostIcon Icon)
{
    public bool IsBangla => Lang == "bn";
    public int Year => Published.Year;
    public Topic? Topic => SiteData.FindTopic(Section, TopicKey);

    /// <summary>Photo stories: a cover photo (a file in the post's photos/ folder), where and when.</summary>
    public string? CoverPhoto => Document.GetString(Site.Photos.PhotoHtml.CoverKey);
    public string CoverAlt => Document.GetString(Site.Photos.PhotoHtml.CoverAltKey) ?? Title;
    /// <summary>Who took the cover photo (CoverCredit:), and CoverDepicts: hasib
    /// when the author is in it — the cover's share of credit=/depicts=.</summary>
    public string? CoverCredit => Document.GetString("CoverCredit");
    public string? CoverDepicts => Document.GetString("CoverDepicts");
    public string? Place => Document.GetString("Place");
    public string? When => Document.GetString("When");
    public Site.Photos.Photo? Cover => Site.Photos.PhotoHtml.Cover(Document);

    /// <summary>"Pinned: true" puts the post on the shelf at the top of its section's page.</summary>
    public bool Pinned => Document.GetBool("Pinned");

    /// <summary>"Story: novel" — a long story in chapters inside an ordinary life post:
    /// chapter index instead of the moment list, reading time shown, chapter openers.</summary>
    public bool IsNovel => string.Equals(Document.GetString("Story")?.Trim(), "novel", StringComparison.OrdinalIgnoreCase);

    /// <summary>
    /// Comments under the post (giscus, data/comments.yml): on unless the front
    /// matter says "Comments: false". Drafts and samples never show them.
    /// </summary>
    public bool CommentsOn => Document.GetBool("Comments", true) && !Draft && !IsSample;

    /// <summary>The paper this post is about, when the front matter names one (PaperTitle).</summary>
    public PaperRef? Paper => PaperRef.From(Document);

    /// <summary>Kept for templates written before sections existed: the section's key.</summary>
    public string Category => Section;

    public static Post From(IDocument doc)
    {
        string section = doc.GetString(SiteKeys.Category, Writing.Sections[0]);
        string? topic = doc.GetString(SiteKeys.Topic);
        var tags = doc.GetList<string>(SiteKeys.Tags) ?? (IReadOnlyList<string>)Array.Empty<string>();

        return new Post(
            doc,
            doc.GetString(Keys.Title) ?? doc.Source.FileNameWithoutExtension.ToString(),
            Seo.Link(doc),
            doc.GetDateTime(WebKeys.Published, doc.Source.IsNull ? DateTime.Today : File.GetCreationTime(doc.Source.FullPath)),
            doc.ContainsKey("Updated") ? doc.GetDateTime("Updated") : null,
            doc.GetString(SiteKeys.InLanguage, "en"),
            doc.GetString(SiteKeys.Kind, "article"),
            section,
            topic,
            doc.GetString(WebKeys.Description, ""),
            tags,
            doc.GetString(SiteKeys.Series),
            doc.GetInt(SiteKeys.SeriesPart),
            doc.GetString(SiteKeys.Translation),
            doc.ContainsKey(SiteKeys.TranslatedFrom),
            doc.GetBool(SiteKeys.Draft),
            doc.GetBool(SiteKeys.Sample),
            doc.GetString(SiteKeys.Project),
            PostIcon.Resolve(doc.GetString(SiteKeys.Icon), section, topic, tags));
    }
}

/// <summary>
/// The small sticker beside a post in every list. Either a logo file from /assets/icons
/// or an id in the SVG sprite (#d-... doodles, #i-... line icons, #b-... brand marks).
/// </summary>
public sealed record PostIcon(string Value)
{
    private static readonly HashSet<string> MonoLogos = new() { "mysql.svg", "wordpress.svg" };

    public bool IsSprite => Value.StartsWith('#');
    public bool IsBrandMark => Value.StartsWith("#b-");
    public string Src => "/assets/icons/" + Value;
    public bool Mono => MonoLogos.Contains(Value);

    /// <summary>Explicit Icon, then the first tag with a known logo, then the topic, then the section.</summary>
    public static PostIcon Resolve(string? explicitIcon, string section, string? topic, IReadOnlyList<string> tags)
    {
        if (!string.IsNullOrWhiteSpace(explicitIcon))
        {
            return new PostIcon(explicitIcon);
        }

        SectionInfo? info = SiteData.Sections.Find(section);
        if (info?.TagIcons ?? true)
        {
            var map = SiteData.TagIcons;
            foreach (string tag in tags)
            {
                if (map.TryGetValue(tag.ToLowerInvariant(), out string? icon))
                {
                    return new PostIcon(icon);
                }
            }
        }

        if (SiteData.FindTopic(section, topic) is { Icon.Length: > 0 } t)
        {
            return new PostIcon(t.Icon);
        }

        return new PostIcon(info is { Icon.Length: > 0 } ? info.Icon : "#d-pencil");
    }
}

public static class SiteKeys
{
    // Not "Lang": Statiq falls back to environment variables, and $LANG would leak in.
    public const string InLanguage = nameof(InLanguage);
    public const string Kind = nameof(Kind);
    public const string Category = nameof(Category);
    public const string Topic = nameof(Topic);
    public const string Tags = nameof(Tags);
    public const string Icon = nameof(Icon);
    public const string Series = nameof(Series);
    public const string SeriesPart = nameof(SeriesPart);
    public const string Translation = nameof(Translation);
    public const string TranslatedFrom = nameof(TranslatedFrom);
    public const string Draft = nameof(Draft);
    public const string Sample = nameof(Sample);
    public const string Image = nameof(Image);
    public const string Project = nameof(Project);
}

/// <summary>
/// Queries over the content pipeline's output. Every list is in one language:
/// English pages never show Bangla posts and the other way round.
/// </summary>
public static class Writing
{
    /// <summary>The Kinds a post can have, one per section in data/sections.yml (article, essay).</summary>
    public static IReadOnlyList<string> Kinds => SiteData.Sections.Kinds;

    /// <summary>The writing sections' keys, in order (data/sections.yml).</summary>
    public static IReadOnlyList<string> Sections => SiteData.Sections.Keys;

    public static IReadOnlyList<Post> All(IEnumerable<IDocument> content) => content
        .Where(d => d.ContainsKey(SiteKeys.Kind) && Kinds.Contains(d.GetString(SiteKeys.Kind)))
        .Where(d => d.Source.Extension == ".md")
        .Select(Post.From)
        .OrderByDescending(p => p.Published)
        .ThenBy(p => p.Title)
        .ToList();

    /// <summary>Posts in one language, optionally narrowed to a section and a topic.</summary>
    public static IReadOnlyList<Post> In(IEnumerable<IDocument> content, string lang, string? section = null, string? topic = null) =>
        All(content)
            .Where(p => p.Lang == lang
                && (section is null || p.Section == section)
                && (topic is null || p.TopicKey == topic))
            .ToList();

    /// <summary>Every other-language version of a post, matched on the shared <c>Translation</c> key.</summary>
    public static IReadOnlyList<Post> TranslationsOf(Post post, IEnumerable<IDocument> content) =>
        post.Translation is null
            ? Array.Empty<Post>()
            : All(content).Where(p => p.Translation == post.Translation && p.Link != post.Link).ToList();

    public static bool HasTranslation(Post post, IEnumerable<IDocument> content) => TranslationsOf(post, content).Count > 0;

    public static IReadOnlyList<Post> SeriesOf(Post post, IEnumerable<IDocument> content) =>
        post.Series is null
            ? Array.Empty<Post>()
            : All(content).Where(p => p.Series == post.Series && p.Lang == post.Lang).OrderBy(p => p.SeriesPart).ToList();

    /// <summary>Same-language posts that share tags or a topic with this one.</summary>
    public static IEnumerable<Post> Related(Post post, IEnumerable<IDocument> content, int take = 3) =>
        All(content)
            .Where(p => p.Link != post.Link && p.Lang == post.Lang)
            .Select(p => (Post: p,
                Score: p.Tags.Intersect(post.Tags, StringComparer.OrdinalIgnoreCase).Count() * 2
                    + (p.TopicKey != null && p.TopicKey == post.TopicKey ? 2 : 0)
                    + (p.Section == post.Section ? 1 : 0)))
            .Where(x => x.Score > 1)
            .OrderByDescending(x => x.Score)
            .ThenByDescending(x => x.Post.Published)
            .Take(take)
            .Select(x => x.Post);

    // ---------- Navigation ----------

    /// <summary>
    /// Which header tab (data/nav.yml) a page belongs to, or null (home, all-writing lists).
    /// A page's own Section wins; a tag or series page goes with the section most of its
    /// posts are in; otherwise the first part of the URL decides.
    /// </summary>
    public static string? NavSection(IDocument doc)
    {
        string? own = doc.GetString("Section");
        if (!string.IsNullOrEmpty(own)) return own;

        string? fromPosts = doc.GetChildren()
            .Select(c => c.GetString("Section"))
            .Where(s => !string.IsNullOrEmpty(s))
            .GroupBy(s => s)
            .OrderByDescending(g => g.Count())
            .Select(g => g.Key)
            .FirstOrDefault();
        if (fromPosts != null) return fromPosts;

        var parts = Seo.Link(doc).Split('/', StringSplitOptions.RemoveEmptyEntries).ToList();
        if (parts.Count > 0 && parts[0] == "bn") parts.RemoveAt(0);
        if (parts.Count == 0) return null;
        string first = Path.GetFileNameWithoutExtension(parts[0]);
        // The header tabs (data/nav.yml) decide: a tab's own key, or one of its "also" parts.
        return SiteData.Nav.Tabs.FirstOrDefault(t => t.Key == first || t.Also.Contains(first))?.Key;
    }

    // ---------- URLs ----------

    public static string Prefix(string lang) => lang == "bn" ? "/bn" : "";

    public static string SectionLink(string section, string lang = "en") => $"{Prefix(lang)}/{section}/";

    /// <summary>A section's folder under input/ and output/: "tech", or "bn/tech" for Bangla.</summary>
    public static string SectionFolder(string section, string lang) => $"{Prefix(lang)}/{section}".TrimStart('/');

    public static string TopicLink(string section, string topic, string lang = "en") => $"{Prefix(lang)}/{section}/{topic}/";

    public static string TagLink(string tag, string lang = "en") => $"{Prefix(lang)}/tags/{Slug(tag)}/";

    public static string SeriesLink(string series) => "/series/" + Slug(series) + "/";

    public static string Slug(string value) =>
        Regex.Replace(value.Trim().ToLowerInvariant(), @"[^\p{L}\p{M}\p{Nd}]+", "-").Trim('-');

    /// <summary>Minutes to read, from rendered HTML. Bangla is read a little slower than English.</summary>
    public static int ReadingMinutes(string html, string lang)
    {
        string text = Regex.Replace(html, "<pre.*?</pre>", " ", RegexOptions.Singleline);
        // Captions, credits and moment furniture aren't reading.
        text = Regex.Replace(text, "<figcaption.*?</figcaption>", " ", RegexOptions.Singleline);
        text = Regex.Replace(text, "<span class=\"ph-note\">.*?</span>", " ", RegexOptions.Singleline);
        text = Regex.Replace(text, "<p class=\"moment-date\">.*?</p>", " ", RegexOptions.Singleline);
        text = Regex.Replace(text, "<span class=\"moment-place\">.*?</span>", " ", RegexOptions.Singleline);
        text = Regex.Replace(text, "<[^>]+>", " ");
        int words = Regex.Matches(text, @"\S+").Count;
        int wpm = Lang.WordsPerMinute(lang);
        return Math.Max(1, (int)Math.Round(words / (double)wpm));
    }

    /// <summary>
    /// A novel's chapters with their link ids, and the body rewritten to carry
    /// them. The author writes only "## অধ্যায় ১ — …": a ভূমিকা/Prologue chapter
    /// is #prologue, the rest are #chapter-1, #chapter-2, … counting only
    /// non-prologue chapters — the same rule as the plugin's chapters.ts, so
    /// preview pills jump where the site's do. An explicit {#custom} id is
    /// honoured: Markdig gives every heading an id, so an id that is not the
    /// heading's own slug (or its duplicate -1 form) is the author's, and
    /// generated ids step around it. Moment headings are scenes, untouched.
    /// </summary>
    public static (string Html, IReadOnlyList<(string Id, string Title)> Chapters) NovelChapters(string html)
    {
        var heading = new Regex(@"<h2(?![^>]*class=""[^""]*moment-h)([^>]*)>(.*?)</h2>",
            RegexOptions.Singleline | RegexOptions.IgnoreCase);
        var found = new List<(string Inner, string Title, string? Explicit)>();
        foreach (Match m in heading.Matches(html))
        {
            string inner = m.Groups[2].Value;
            string title = System.Net.WebUtility.HtmlDecode(Regex.Replace(inner, "<[^>]+>", "")).Trim();
            if (title.Length == 0) continue;
            string id = Regex.Match(m.Groups[1].Value, @"\sid=""([^""]+)""").Groups[1].Value;
            string slug = Slug(title);
            bool generated = id.Length == 0 || id == slug ||
                Regex.IsMatch(id, "^" + Regex.Escape(slug) + @"-\d+$");
            found.Add((inner, title, generated ? null : id));
        }

        var taken = new HashSet<string>(found.Where(c => c.Explicit != null).Select(c => c.Explicit!));
        var used = new HashSet<string>();
        var ids = new List<string>();
        int n = 0;
        foreach (var c in found)
        {
            string id;
            bool prologue = c.Title.StartsWith("ভূমিকা", StringComparison.Ordinal) ||
                (c.Title.StartsWith("Prologue", StringComparison.OrdinalIgnoreCase) &&
                 (c.Title.Length == 8 || !char.IsLetter(c.Title[8])));
            if (c.Explicit != null)
            {
                id = c.Explicit;
            }
            else if (prologue)
            {
                id = "prologue";
                for (int k = 2; taken.Contains(id) || used.Contains(id); k++) id = $"prologue-{k}";
            }
            else
            {
                do { id = $"chapter-{++n}"; } while (taken.Contains(id) || used.Contains(id));
            }
            used.Add(id);
            ids.Add(id);
        }

        int at = 0;
        string rewritten = heading.Replace(html, m =>
        {
            string inner = m.Groups[2].Value;
            string title = System.Net.WebUtility.HtmlDecode(Regex.Replace(inner, "<[^>]+>", "")).Trim();
            if (title.Length == 0) return m.Value;
            string attrs = m.Groups[1].Value;
            string id = ids[at++];
            attrs = Regex.IsMatch(attrs, @"\sid=""[^""]*""")
                ? Regex.Replace(attrs, @"\sid=""[^""]*""", $@" id=""{id}""")
                : attrs + $@" id=""{id}""";
            return $"<h2{attrs}>{inner}</h2>";
        });
        var chapters = found.Select((c, i) => (ids[i], c.Inner)).ToList();
        return (rewritten, chapters);
    }
}

/// <summary>Model for the _PostList partial.</summary>
public sealed record PostList(IEnumerable<Post> Posts, string Lang = "en", bool ByYear = true, string Empty = "", bool ShowSection = false, bool Compact = false);

/// <summary>Model for the _SectionPage partial: a section (tech or life), in one language, maybe one topic.</summary>
public sealed record SectionPage(string Section, string Lang, string? TopicKey);

/// <summary>One series card: its name, every part in order, and the language to label it in.</summary>
public sealed record SeriesCard(string Name, IReadOnlyList<Post> Parts, string Lang = "en")
{
    public Post Latest => Parts.OrderByDescending(p => p.SeriesPart).ThenByDescending(p => p.Published).First();
    public SeriesInfo? Info => SiteData.FindSeries(Name);
    public string? About => Info?.AboutIn(Lang);

    /// <summary>The section of its first part: tech or life. Decides the card's colour.</summary>
    public string Section => Parts.OrderBy(p => p.SeriesPart).First().Section;

    /// <summary>A cover image from data/series.yml, if it names one.</summary>
    public string? Cover => Info?.Cover is { Length: > 0 } c ? c : null;

    /// <summary>The icon from data/series.yml, else the first part's topic icon, else the section's.</summary>
    public PostIcon Icon
    {
        get
        {
            if (Info?.Icon is { Length: > 0 } icon) return new PostIcon(icon);
            Post first = Parts.OrderBy(p => p.SeriesPart).First();
            return PostIcon.Resolve(null, first.Section, first.TopicKey, Array.Empty<string>());
        }
    }
}
