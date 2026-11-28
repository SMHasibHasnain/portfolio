using System.Xml.Linq;
using Statiq.Common;
using Statiq.Core;

namespace Site.Pipelines;

/// <summary>
/// sitemap.xml, replacing Statiq's built-in one (turned off in settings.yml) for two
/// reasons: folder pages need their trailing slash, and a post that exists in English
/// and Bangla should list both versions as xhtml:link alternates, as Google recommends.
/// </summary>
public sealed class SitemapPipeline : Pipeline
{
    private static readonly XNamespace Sm = "http://www.sitemaps.org/schemas/sitemap/0.9";
    private static readonly XNamespace Xhtml = "http://www.w3.org/1999/xhtml";

    public SitemapPipeline()
    {
        Dependencies.AddRange(nameof(Statiq.Web.Pipelines.Content), nameof(Statiq.Web.Pipelines.Archives));

        ProcessModules = new ModuleList
        {
            new ExecuteConfig(Config.FromContext(context =>
            {
                var content = context.Outputs.FromPipeline(nameof(Statiq.Web.Pipelines.Content));
                var pages = content
                    .Concat(context.Outputs.FromPipeline(nameof(Statiq.Web.Pipelines.Archives)))
                    .Where(d => d.Destination.Extension == ".html")
                    .Where(d => d.GetBool("IncludeInSitemap", true) && !d.GetBool("NoIndex"))
                    .Select(d => (Doc: d, Url: Seo.Absolute(Seo.Link(d))))
                    .DistinctBy(p => p.Url)
                    .OrderBy(p => p.Url, StringComparer.Ordinal);

                var urlset = new XElement(Sm + "urlset",
                    new XAttribute(XNamespace.Xmlns + "xhtml", Xhtml),
                    pages.Select(p => Entry(p.Doc, p.Url, content)));

                string xml = new XDocument(new XDeclaration("1.0", "utf-8", null), urlset).Declaration + "\n" + urlset;
                return (object)context.CreateDocument(
                    new NormalizedPath("sitemap.xml"),
                    context.GetContentProvider(xml, MediaTypes.Xml));
            })),
        };

        OutputModules = new ModuleList { new WriteFiles() };
    }

    private static XElement Entry(IDocument doc, string url, IEnumerable<IDocument> content)
    {
        var entry = new XElement(Sm + "url", new XElement(Sm + "loc", url));

        bool isPost = doc.Source.Extension == ".md" && Writing.Kinds.Contains(doc.GetString(SiteKeys.Kind));
        if (isPost)
        {
            Post post = Post.From(doc);
            entry.Add(new XElement(Sm + "lastmod", Lang.Iso(post.Updated ?? post.Published)));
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

        return entry;
    }

    private static XElement Alternate(string lang, string href) => new(
        Xhtml + "link",
        new XAttribute("rel", "alternate"),
        new XAttribute("hreflang", lang),
        new XAttribute("href", href));
}
