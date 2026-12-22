using System.Xml.Linq;
using Statiq.Common;
using Site.Photos;
using Statiq.Core;

namespace Site.Pipelines;

/// <summary>
/// sitemap.xml (and robots.txt, which links to it), replacing Statiq's built-in one (turned off in settings.yml) for two
/// reasons: folder pages need their trailing slash, and a post that exists in English
/// and Bangla should list both versions as xhtml:link alternates, as Google recommends.
/// </summary>
public sealed class SitemapPipeline : Pipeline
{
    private static readonly XNamespace Sm = "http://www.sitemaps.org/schemas/sitemap/0.9";
    private static readonly XNamespace Xhtml = "http://www.w3.org/1999/xhtml";
    private static readonly XNamespace Img = "http://www.google.com/schemas/sitemap-image/1.1";

    public SitemapPipeline()
    {
        Dependencies.AddRange(nameof(Statiq.Web.Pipelines.Content), nameof(Statiq.Web.Pipelines.Archives));

        ProcessModules = new ModuleList
        {
            new ExecuteConfig(Config.FromContext(async context =>
            {
                var content = context.Outputs.FromPipeline(nameof(Statiq.Web.Pipelines.Content));
                var pages = content
                    .Concat(context.Outputs.FromPipeline(nameof(Statiq.Web.Pipelines.Archives)))
                    .Where(d => d.Destination.Extension == ".html")
                    .Where(d => d.GetBool("IncludeInSitemap", true) && !d.GetBool("NoIndex"))
                    .Select(d => (Doc: d, Url: Seo.Absolute(Seo.Link(d))))
                    .DistinctBy(p => p.Url)
                    .OrderBy(p => p.Url, StringComparer.Ordinal)
                    .ToList();

                // Photos on each page, so Google/Bing Images find them even before they render
                // the page. The portrait is a plain <img> on home/about, not a photo shortcode,
                // so it is added by hand there, titled with both name forms: without this the
                // only indexed image of the person was a dead file from the old WordPress site.
                var photos = new Dictionary<string, IReadOnlyList<(string Url, string? Title, string? Caption)>>();
                foreach (var (doc, url) in pages)
                {
                    var found = PagePhotos.In(await doc.GetContentStringAsync())
                        .Select(p => (p.Url, (string?)null, string.IsNullOrWhiteSpace(p.Alt) ? null : p.Alt))
                        .ToList();
                    if (Post.From(doc) is { Cover: { } cover } && doc.Source.Extension == ".md")
                    {
                        found.Insert(0, (cover.Url(cover.Largest), null, null));
                    }
                    string link = Seo.Link(doc);
                    if (link is "/" or "/bn/" or "/about" or "/bn/about"
                        && SiteData.Profile.PhotoJpg.Length > 0)
                    {
                        var p = SiteData.Profile;
                        bool bn = link.StartsWith("/bn", StringComparison.Ordinal);
                        found.Insert(0, (p.PhotoJpg,
                            bn ? p.NameBn : p.Name,
                            bn ? $"{p.NameBn} ({p.Name})" : $"{p.Name} ({p.NameBn})"));
                    }
                    photos[url] = found.DistinctBy(p => p.Url).ToList();
                }

                var urlset = new XElement(Sm + "urlset",
                    new XAttribute(XNamespace.Xmlns + "xhtml", Xhtml),
                    new XAttribute(XNamespace.Xmlns + "image", Img),
                    pages.Select(p => Entry(p.Doc, p.Url, content, photos[p.Url])));

                string xml = new XDocument(new XDeclaration("1.0", "utf-8", null), urlset).Declaration + "\n" + urlset;
                // robots.txt points at the sitemap, so it needs the domain from settings.yml too.
                string robots = $"User-agent: *\nAllow: /\n\nSitemap: {Seo.Absolute("/sitemap.xml")}\n";
                var files = new List<IDocument>
                {
                    context.CreateDocument(new NormalizedPath("sitemap.xml"), context.GetContentProvider(xml, MediaTypes.Xml)),
                    context.CreateDocument(new NormalizedPath("robots.txt"), context.GetContentProvider(robots, "text/plain")),
                };
                // IndexNow key file: /<key>.txt containing the key, which is how the
                // deploy workflow's ping proves it speaks for this site.
                string indexNowKey = context.Settings.GetString("IndexNowKey", "") ?? "";
                if (indexNowKey.Length > 0)
                {
                    files.Add(context.CreateDocument(new NormalizedPath(indexNowKey + ".txt"),
                        context.GetContentProvider(indexNowKey, "text/plain")));
                }
                return (object)files;
            })),
        };

        OutputModules = new ModuleList { new WriteFiles() };
    }

    private static XElement Entry(IDocument doc, string url, IEnumerable<IDocument> content,
        IReadOnlyList<(string Url, string? Title, string? Caption)> photos)
    {
        var entry = new XElement(Sm + "url", new XElement(Sm + "loc", url));

        if (LastModified(doc, content) is { } lastmod)
        {
            entry.Add(new XElement(Sm + "lastmod", Lang.Iso(lastmod)));
        }

        // Any page or post that exists in both languages lists both, plus x-default.
        var versions = Seo.Versions(doc, content);
        if (versions.Count > 1)
        {
            foreach (var v in versions.OrderBy(v => v.Lang))
            {
                entry.Add(Alternate(v.Lang, Seo.Absolute(v.Link)));
            }

            var original = versions.FirstOrDefault(v => !v.IsTranslated);
            entry.Add(Alternate("x-default", Seo.Absolute((original.Link ?? versions[0].Link))));
        }

        // Google reads up to 1,000 images per page. Title/caption are optional in the
        // image sitemap; Bing uses them to tie a photo to a name search.
        foreach (var photo in photos.Take(1000))
        {
            var image = new XElement(Img + "image", new XElement(Img + "loc", Seo.Absolute(photo.Url)));
            if (photo.Title is { } title)
            {
                image.Add(new XElement(Img + "title", title));
            }
            if (photo.Caption is { } caption)
            {
                image.Add(new XElement(Img + "caption", caption));
            }
            entry.Add(image);
        }

        return entry;
    }

    /// <summary>
    /// When a page last changed, only where that is known for sure: a post's Updated or Published
    /// date, a project's Updated date, a resource's Updated or Published date, any page's own
    /// Updated date from its front matter, and for a list page (home, a section, a series, a tag)
    /// the newest of its own Updated date and the newest post on it. File times and the build
    /// date are not used: on CI every file has the checkout's time, and a lastmod that moves on
    /// every deploy teaches search engines to ignore it. Bump a page's Updated by hand when its
    /// content or structured data changes in a way a reader or search engine would notice.
    /// </summary>
    private static DateTime? LastModified(IDocument doc, IEnumerable<IDocument> content)
    {
        DateTime? own = doc.ContainsKey("Updated") ? doc.GetDateTime("Updated") : null;
        if (doc.Source.Extension == ".md" && Writing.Kinds.Contains(doc.GetString(SiteKeys.Kind)))
        {
            Post post = Post.From(doc);
            return Latest(own, post.Updated ?? post.Published);
        }
        if (doc.GetString(SiteKeys.Kind) == "project")
        {
            return own;
        }
        if (doc.GetString(SiteKeys.Kind) == "resource")
        {
            ResourceDoc r = Resources.From(doc);
            return Latest(own, r.Updated ?? r.Published);
        }

        string link = Seo.Link(doc);
        if (!link.EndsWith('/'))
        {
            return own;
        }
        string lang = doc.GetString(SiteKeys.InLanguage, "en");
        var posts = Writing.All(content).Where(p => p.Lang == lang);
        // A folder page lists what is under it; a series or tag page lists its own posts.
        var listed = doc.GetChildren().Count > 0
            ? doc.GetChildren().Select(Post.From)
            : link is "/" or "/bn/" ? posts : posts.Where(p => p.Link.StartsWith(link, StringComparison.Ordinal));
        return Latest(own, listed.Select(p => (DateTime?)(p.Updated ?? p.Published)).Max());
    }

    private static DateTime? Latest(DateTime? a, DateTime? b) =>
        a is null ? b : b is null ? a : a > b ? a : b;

    private static XElement Alternate(string lang, string href) => new(
        Xhtml + "link",
        new XAttribute("rel", "alternate"),
        new XAttribute("hreflang", lang),
        new XAttribute("href", href));
}
