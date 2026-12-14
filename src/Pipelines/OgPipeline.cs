using Site.Og;
using Statiq.Common;
using Statiq.Core;

namespace Site.Pipelines;

/// <summary>
/// A social card (og:image) for every post, project and indexable page, written to
/// /og/&lt;page path&gt;.png (the home page's is /og/index.png). Cards are cached in .og-cache/
/// by a hash of everything drawn on them, so an unchanged page is never re-drawn.
/// A page with its own "Image:" in front matter gets no generated card. Photo stories,
/// the home, about and work pages show a photo as a polaroid instead of an icon sticker.
/// </summary>
public sealed class OgPipeline : Pipeline
{
    public OgPipeline()
    {
        Dependencies.AddRange(nameof(Statiq.Web.Pipelines.Content), nameof(Statiq.Web.Pipelines.Archives));

        ProcessModules = new ModuleList
        {
            new ExecuteConfig(Config.FromContext(async context =>
            {
                var content = context.Outputs.FromPipeline(nameof(Statiq.Web.Pipelines.Content));
                var archives = context.Outputs.FromPipeline(nameof(Statiq.Web.Pipelines.Archives));

                // Each post's pile of photos (cover first), as files to draw from.
                var piles = new Dictionary<string, IReadOnlyList<string>>();
                foreach (Post post in Writing.All(content))
                {
                    var pile = Site.Photos.Pile.For(post, await post.Document.GetContentStringAsync());
                    piles[post.Link] = pile.Select(p => Site.Photos.PhotoLibrary.CachedFile(p, p.Widths.FirstOrDefault(w => w >= 960, p.Largest))).ToList();
                }
                string root = Directory.GetCurrentDirectory();
                string cacheDir = Path.Combine(root, ".og-cache");
                Directory.CreateDirectory(cacheDir);

                using var renderer = new OgRenderer(
                    Path.Combine(root, "og", "fonts"),
                    Path.Combine(root, "input", "assets", "icons"),
                    Path.Combine(root, "input", "_partials", "_Icons.cshtml"),
                    SiteData.Theme);

                var cards = Cards(content, archives, piles).DistinctBy(c => c.Link).ToList();
                var documents = new List<IDocument>();
                foreach (var (link, card) in cards)
                {
                    string cached = Path.Combine(cacheDir, card.Hash() + ".png");
                    if (!File.Exists(cached))
                    {
                        File.WriteAllBytes(cached, renderer.Render(card));
                    }

                    documents.Add(context.CreateDocument(
                        new NormalizedPath(Og.PathFor(link).TrimStart('/')),
                        context.GetContentProvider(File.OpenRead(cached), MediaTypes.Png)));
                }

                context.LogInformation(null, $"{cards.Count} social cards ready");
                return (object)documents;
            })),
        };

        OutputModules = new ModuleList { new WriteFiles() };
    }

    private static IEnumerable<(string Link, OgCard Card)> Cards(IEnumerable<IDocument> content, IEnumerable<IDocument> archives, IReadOnlyDictionary<string, IReadOnlyList<string>> piles)
    {
        string root = Directory.GetCurrentDirectory();

        foreach (Post post in Writing.All(content).Where(p => !p.Document.ContainsKey(SiteKeys.Image)))
        {
            string section = Lang.T("sec." + post.Section, post.Lang);
            string label = post.Topic is { } t ? $"{section.ToLowerInvariant()} · {t.NameIn(post.Lang)}" : section.ToLowerInvariant();
            string meta = Lang.Date(post.Published, post.Lang);

            // A photo story shows its photos as a pile of polaroids (or its one photo as a single
            // polaroid), the top one captioned with the place.
            var pile = piles.TryGetValue(post.Link, out var found) ? found : Array.Empty<string>();
            string? photo = pile.Count > 0 ? pile[0] : null;
            yield return (post.Link, new OgCard(post.Title, post.Description, post.Lang, Og.Variant(post.Section), label, Og.Accent(post.Section), post.Icon.Value, meta, photo, post.Place, pile.Count > 1 ? pile : null));
        }

        foreach (ProjectDoc p in Projects.All(content))
        {
            string? photo = p.Cover is { } c && !c.StartsWith("http") ? Path.Combine(root, "input", c.TrimStart('/')) : null;
            yield return (p.Link, new OgCard(p.Name, p.Summary, "en", "project", Lang.T("og.project", "en", ("type", p.Type.Label.ToLowerInvariant())), Og.Accent("project-" + p.Type.Key), p.Type.Icon, p.Context, photo));
        }

        foreach (ResourceDoc r in Resources.All(content))
        {
            string? photo = r.CoverFile;
            string meta = string.Join(" · ", new[] { r.Format, r.Pages is { } n ? Lang.N("res.pages", n, r.Lang) : null, r.Size }.Where(x => !string.IsNullOrEmpty(x)));
            yield return (r.Link, new OgCard(r.Title, r.Summary, r.Lang, "page", Lang.T("og.resource", r.Lang, ("type", r.TypeLabel.ToLowerInvariant())), Og.Accent("pen"), "#d-book", meta, photo));
        }

        // Topic, tag and series pages come from the Archives pipeline.
        foreach (IDocument page in content.Concat(archives).Where(Og.IsPage))
        {
            yield return (Seo.Link(page), Og.PageCard(page, content, root, piles));
        }
    }
}

/// <summary>Where a page's card lives, and the accent colour per section.</summary>
public static class Og
{
    /// <summary>The card shared by any page that has none of its own.</summary>
    public const string Fallback = "/og/index.png";

    public static string PathFor(string link)
    {
        string path = link.Trim('/');
        return "/og/" + (path.Length == 0 ? "index" : path) + ".png";
    }

    /// <summary>
    /// The og:image of any page: its own "Image:" if it names one, else its generated card.
    /// Every post, project and indexable page gets a card; the rest share the home page's.
    /// </summary>
    public static string ImageFor(IDocument doc) =>
        doc.GetString(SiteKeys.Image)
        ?? (IsWriting(doc) || IsProject(doc) || IsResource(doc) || IsPage(doc) ? PathFor(Seo.Link(doc)) : Fallback);

    public static string MediaType(string image) => System.IO.Path.GetExtension(image).ToLowerInvariant() switch
    {
        ".jpg" or ".jpeg" => "image/jpeg",
        ".webp" => "image/webp",
        _ => "image/png",
    };

    private static bool IsWriting(IDocument doc) =>
        doc.Source.Extension == ".md" && Writing.Kinds.Contains(doc.GetString(SiteKeys.Kind));

    private static bool IsProject(IDocument doc) =>
        doc.Source.Extension == ".md" && doc.GetString(SiteKeys.Kind) == "project";

    private static bool IsResource(IDocument doc) =>
        doc.Source.Extension == ".md" && doc.GetString(SiteKeys.Kind) == "resource";

    /// <summary>Every other HTML page that search engines may list: home, sections, topics, tags, about…</summary>
    public static bool IsPage(IDocument doc) =>
        doc.Destination.Extension == ".html"
        && doc.Source.Extension is ".md" or ".cshtml"
        && !IsWriting(doc) && !IsProject(doc) && !IsResource(doc)
        && !doc.ContainsKey(SiteKeys.Image)
        && !doc.GetBool("NoIndex")
        && doc.Destination.FileNameWithoutExtension.ToString() != "404";

    public static OgCard PageCard(IDocument doc, IEnumerable<IDocument> content, string root, IReadOnlyDictionary<string, IReadOnlyList<string>>? piles = null)
    {
        Profile me = SiteData.Profile;
        string lang = doc.GetString(SiteKeys.InLanguage, "en");
        bool bn = lang == "bn";
        string title = doc.GetString(Keys.Title, me.Name);
        string description = Seo.Description(doc);
        string? section = Writing.NavSection(doc);
        string accent = Accent(section ?? Writing.Sections[0]);
        string variant = SiteData.Sections.Find(section)?.WarmCard == true ? WarmVariant : "page";
        string name = bn ? me.NameBn : me.Name;
        string? group = doc.GetString(Keys.GroupKey);
        int children = doc.GetChildren().Count;

        var parts = Seo.Link(doc).Split('/', StringSplitOptions.RemoveEmptyEntries).ToList();
        if (parts.Count > 0 && parts[0] == "bn") parts.RemoveAt(0);
        string first = parts.Count == 0 ? "" : Path.GetFileNameWithoutExtension(parts[0]);

        string Posts(int n) => Lang.N("og.posts", n, lang);
        string mePhoto = Path.Combine(root, "input", me.PhotoJpg.TrimStart('/'));
        string thatsMe = Lang.T("og.thatsMe", lang);

        string label, icon = "#d-pencil", meta = name;
        string? photo = null, caption = null;
        IReadOnlyList<string>? pile = null;

        if (doc.GetBool("IsHome"))
        {
            title = me.In(lang).Headline;
            label = Lang.T("og.hello", lang, ("name", me.In(lang).ShortName));
            (photo, caption) = (mePhoto, thatsMe);
        }
        else if (first is "about" or "work")
        {
            label = doc.GetString("Kicker") ?? (first == "work" ? Lang.T("work.hand", lang) : Lang.T("og.about", lang));
            (photo, caption) = (mePhoto, thatsMe);
        }
        else if (Writing.Sections.Contains(first))
        {
            string sec = Lang.T("sec." + first, lang).ToLowerInvariant();
            Topic? topic = group is null ? null : SiteData.FindTopic(first, group);
            label = Lang.T(topic is null ? "og.section" : "topic.hand", lang, ("section", sec));
            icon = PostIcon.Resolve(null, first, topic?.Key, Array.Empty<string>()).Value;
            meta = Posts(topic is null ? Writing.In(content, lang, first).Count : children);

            // A section's own page with photo stories in it shows a pile of them: one photo
            // from each pinned post first, then from the newest.
            if (topic is null && piles is not null)
            {
                var from = Writing.In(content, lang, first).OrderByDescending(p => p.Pinned).ThenByDescending(p => p.Published);
                var picked = from.Select(p => piles.TryGetValue(p.Link, out var f) && f.Count > 0 ? f[0] : null)
                    .Where(f => f is not null).Select(f => f!).Distinct().Take(3).ToList();
                if (picked.Count >= 2) pile = picked;
            }
        }
        else if (first == "tags")
        {
            label = Lang.T(group is null ? "og.tags" : "tags.hand", lang);
            icon = group is not null && SiteData.TagIcons.TryGetValue(group.ToLowerInvariant(), out string? logo) ? logo : "#d-pencil";
            if (group is not null) meta = Posts(children);
        }
        else if (first == "series")
        {
            label = Lang.T("series.hand", lang);
            icon = "#i-layers";
            if (group is not null) meta = Lang.N("og.parts", children, lang);
        }
        else
        {
            (label, icon) = first switch
            {
                "now" => (Lang.T("og.now", lang), "#d-sprout"),
                "uses" => (Lang.T("og.uses", lang), "#i-box"),
                "feeds" => (Lang.T("og.feeds", lang), "#i-rss"),
                "writing" => (Lang.T("og.writing", lang), "#d-book"),
                "resources" => (Lang.T("og.resources", lang), "#d-book"),
                _ => ("", "#d-pencil"),
            };
            label = doc.GetString("Kicker") ?? label;
        }

        return new OgCard(title, description, lang, variant, label, accent, icon, meta, photo ?? pile?[0], caption, pile);
    }

    /// <summary>Cards of a section with warmCard in data/sections.yml get the warm paper and red tape.</summary>
    public const string WarmVariant = "warm";

    public static string Variant(string section) =>
        SiteData.Sections.Find(section)?.WarmCard == true ? WarmVariant : section;

    /// <summary>
    /// The card's accent: the section's colour ("tech", "life") or a project type's
    /// ("project-webapp"), from the light theme in data/theme.yml; anything else gets the pen colour.
    /// </summary>
    public static string Accent(string kind)
    {
        ThemeData theme = SiteData.Theme;
        return theme.LightValue(theme.HasColor(kind) ? kind : "pen");
    }
}
