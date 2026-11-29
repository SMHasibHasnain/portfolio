using Statiq.Web;
using Statiq.Common;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace Site;

/// <summary>
/// Structured data (schema.org JSON-LD). Built with System.Text.Json so titles with
/// quotes or Bangla text can never break the markup.
/// </summary>
public static class Seo
{
    public const string Origin = "https://hasibhasnain.com";

    private static readonly JsonSerializerOptions Options = new()
    {
        WriteIndented = false,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
    };

    /// <summary>
    /// The public URL path of a page. Folder pages (writing/index.html) get a trailing
    /// slash, because that is the URL static hosts actually serve them at; canonical
    /// links, hreflang and the sitemap must all agree with it.
    /// </summary>
    public static string Link(IDocument doc)
    {
        string link = doc.GetLink();
        bool folderPage = doc.Destination.FileName.ToString() == "index.html";
        return folderPage && !link.EndsWith('/') ? link + "/" : link;
    }

    /// <summary>
    /// The other-language versions of any page or post: documents that share its
    /// <c>Translation</c> key. Drives hreflang, the sitemap and the header's language switch.
    /// </summary>
    public static IReadOnlyList<(string Lang, string Link, bool IsTranslated)> Versions(IDocument doc, IEnumerable<IDocument> content)
    {
        string? key = doc.GetString("Translation");
        if (key is null)
        {
            return Array.Empty<(string, string, bool)>();
        }

        return content
            .Where(d => d.GetString("Translation") == key && d.Source.Extension is ".md" or ".cshtml")
            .Select(d => (Lang: d.GetString("InLanguage", "en"), Link: Link(d), IsTranslated: d.ContainsKey("TranslatedFrom")))
            .DistinctBy(v => v.Link)
            .ToList();
    }

    /// <summary>A page's description, or the site's, in the page's language.</summary>
    public static string Description(IDocument doc) =>
        doc.GetString(WebKeys.Description)
        ?? doc.GetString(doc.GetString(SiteKeys.InLanguage) == "bn" ? "SiteDescriptionBn" : WebKeys.SiteDescription)
        ?? "";

    /// <summary>
    /// Text for a double-quoted attribute in &lt;head&gt;. Razor writes ' as &amp;#x27;, which a
    /// later HTML pass escapes again, so share previews showed "doesn&amp;#x27;t". Only the
    /// characters that matter inside double quotes are escaped here.
    /// </summary>
    public static Microsoft.AspNetCore.Html.HtmlString Attr(string? text) => new(
        (text ?? "").Replace("&", "&amp;").Replace("\"", "&quot;").Replace("<", "&lt;").Replace(">", "&gt;"));

    public static string Absolute(string link) =>
        link.StartsWith("http", StringComparison.Ordinal) ? link : Origin + (link.StartsWith('/') ? link : "/" + link);

    public static JsonObject Person()
    {
        Profile p = SiteData.Profile;
        return new JsonObject
        {
            ["@type"] = "Person",
            ["@id"] = Origin + "/#person",
            ["name"] = p.Name,
            ["alternateName"] = p.NameBn,
            ["jobTitle"] = p.Role,
            ["url"] = Origin + "/",
            ["email"] = "mailto:" + p.Email,
            ["image"] = Absolute(p.PhotoJpg),
            ["address"] = new JsonObject
            {
                ["@type"] = "PostalAddress",
                ["addressLocality"] = p.City,
                ["addressCountry"] = p.Country,
            },
            ["alumniOf"] = new JsonObject { ["@type"] = "CollegeOrUniversity", ["name"] = p.University },
            ["knowsLanguage"] = new JsonArray(p.Languages.Select(l => (JsonNode)l).ToArray()),
            ["sameAs"] = new JsonArray(new[] { p.Linkedin, p.Github }.Concat(p.ResearchLinks.Select(l => l.Url)).Select(u => (JsonNode)u).ToArray()),
        };
    }

    public static string Home() => Serialize(new JsonObject
    {
        ["@context"] = "https://schema.org",
        ["@graph"] = new JsonArray(
            Person(),
            new JsonObject
            {
                ["@type"] = "WebSite",
                ["@id"] = Origin + "/#website",
                ["url"] = Origin + "/",
                ["name"] = SiteData.Profile.Name,
                ["inLanguage"] = new JsonArray("en", "bn"),
                ["author"] = new JsonObject { ["@id"] = Origin + "/#person" },
            }),
    });

    public static string Article(Post post, IEnumerable<Post> translations, string? image, IReadOnlyList<Site.Photos.PagePhoto>? photos = null)
    {
        var node = new JsonObject
        {
            ["@context"] = "https://schema.org",
            ["@type"] = "BlogPosting",
            ["headline"] = post.Title,
            ["description"] = post.Description,
            ["url"] = Absolute(post.Link),
            ["mainEntityOfPage"] = Absolute(post.Link),
            ["datePublished"] = Lang.Iso(post.Published),
            ["dateModified"] = Lang.Iso(post.Updated ?? post.Published),
            ["inLanguage"] = post.Lang,
            ["keywords"] = string.Join(", ", post.Tags),
            ["author"] = Person(),
            ["image"] = Absolute(image ?? SiteData.Profile.PhotoJpg),
        };

        // Photo stories: each picture as an ImageObject with its description, who took it and
        // where, which Google Images can show. The social card stays first, as the lead image.
        if (photos is { Count: > 0 })
        {
            var images = new JsonArray(Absolute(image ?? SiteData.Profile.PhotoJpg));
            foreach (var p in photos.Take(50))
            {
                images.Add(Photo(p, post));
            }
            node["image"] = images;
        }
        if (post.Place is { Length: > 0 } place)
        {
            node["contentLocation"] = new JsonObject { ["@type"] = "Place", ["name"] = place };
        }

        // A genuine post points at its translations; a translation points back at the original.
        var others = translations.ToList();
        if (others.Count > 0)
        {
            if (post.IsTranslated)
            {
                Post? original = others.FirstOrDefault(o => !o.IsTranslated);
                if (original is not null)
                {
                    node["translationOfWork"] = Ref(original);
                }
            }
            else
            {
                node["workTranslation"] = new JsonArray(others.Where(o => o.IsTranslated).Select(o => (JsonNode)Ref(o)).ToArray());
            }
        }

        if (post.Series is not null)
        {
            node["isPartOf"] = new JsonObject
            {
                ["@type"] = "CreativeWorkSeries",
                ["name"] = post.Series,
                ["url"] = Absolute(Writing.SeriesLink(post.Series)),
            };
        }

        return Serialize(node);
    }

    private static JsonObject Photo(Site.Photos.PagePhoto photo, Post post)
    {
        var node = new JsonObject
        {
            ["@type"] = "ImageObject",
            ["contentUrl"] = Absolute(photo.Url),
            ["description"] = photo.Alt,
            ["creator"] = new JsonObject { ["@type"] = "Person", ["@id"] = Origin + "/#person", ["name"] = SiteData.Profile.Name },
            ["creditText"] = SiteData.Profile.Name,
            ["copyrightNotice"] = $"© {post.Published.Year} {SiteData.Profile.Name}",
        };
        if (post.Place is { Length: > 0 } place)
        {
            node["contentLocation"] = new JsonObject { ["@type"] = "Place", ["name"] = place };
        }
        return node;
    }

    private static JsonObject Ref(Post p) => new()
    {
        ["@type"] = "BlogPosting",
        ["@id"] = Absolute(p.Link),
        ["inLanguage"] = p.Lang,
    };

    // "</" inside a <script> block would end it early, so it is escaped.
    private static string Serialize(JsonNode node) => node.ToJsonString(Options).Replace("</", "<\\/");
}
