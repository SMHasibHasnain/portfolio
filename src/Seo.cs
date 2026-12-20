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
    /// <summary>The site's domain, from Host in settings.yml ("example.com", no scheme).</summary>
    public static string Host => IExecutionContext.Current?.Settings.GetString(Keys.Host, "") ?? "";

    /// <summary>"https://example.com": Host plus the scheme LinksUseHttps asks for, no trailing slash.</summary>
    public static string Origin =>
        (IExecutionContext.Current?.Settings.GetBool(Keys.LinksUseHttps) == false ? "http://" : "https://") + Host;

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
            ["alternateName"] = new JsonArray(new[] { p.NameBn }.Concat(p.AlternateNames)
                .Where(n => !string.IsNullOrWhiteSpace(n)).Distinct().Select(n => (JsonNode)n).ToArray()),
            ["jobTitle"] = p.Role,
            ["url"] = Origin + "/",
            ["email"] = "mailto:" + p.Email,
            // The portrait as an ImageObject with both name forms as its caption, so
            // Google Images can tie the photo to the person, not just to the page.
            ["image"] = new JsonObject
            {
                ["@type"] = "ImageObject",
                ["contentUrl"] = Absolute(p.PhotoJpg),
                ["caption"] = $"{p.Name} ({p.NameBn})",
                ["name"] = p.Name,
            },
            ["address"] = new JsonObject
            {
                ["@type"] = "PostalAddress",
                ["addressLocality"] = p.City,
                ["addressCountry"] = p.Country,
            },
            ["alumniOf"] = new JsonObject { ["@type"] = "CollegeOrUniversity", ["name"] = p.University },
            ["knowsLanguage"] = new JsonArray(p.Languages.Select(l => (JsonNode)l).ToArray()),
            // Every other place that is also me: profiles, and the older blog, which
            // links back here as the main site. Empty fields stay out.
            ["sameAs"] = new JsonArray(new[] { p.Linkedin, p.Github, p.Blog }.Concat(p.ResearchLinks.Select(l => l.Url)).Concat(p.SocialLinks.Where(l => l.Icon == "#b-facebook").Select(l => l.Url)).Where(u => !string.IsNullOrWhiteSpace(u)).Distinct().Select(u => (JsonNode)u).ToArray()),
        };
    }

    /// <summary>
    /// The home page (either language): the person, the site, and the page itself as a
    /// ProfilePage about that person, which is how Google reads a personal site's home.
    /// </summary>
    public static string Home(string lang, string canonical) => Serialize(new JsonObject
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
                ["alternateName"] = SiteData.Profile.NameBn,
                ["inLanguage"] = new JsonArray("en", "bn"),
                ["author"] = new JsonObject { ["@id"] = Origin + "/#person" },
                ["publisher"] = new JsonObject { ["@id"] = Origin + "/#person" },
            },
            ProfilePageNode(lang, canonical)),
    });

    /// <summary>The About page (either language) as a ProfilePage about the person.</summary>
    public static string About(string lang, string canonical) => Serialize(new JsonObject
    {
        ["@context"] = "https://schema.org",
        ["@graph"] = new JsonArray(Person(), ProfilePageNode(lang, canonical)),
    });

    private static JsonObject ProfilePageNode(string lang, string canonical) => new()
    {
        ["@type"] = "ProfilePage",
        ["@id"] = canonical + "#profilepage",
        ["url"] = canonical,
        ["name"] = lang == "bn" ? SiteData.Profile.NameBn : SiteData.Profile.Name,
        ["inLanguage"] = lang,
        ["isPartOf"] = new JsonObject { ["@id"] = Origin + "/#website" },
        ["mainEntity"] = new JsonObject { ["@id"] = Origin + "/#person" },
    };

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
        // The cover photo joins them with its CoverCredit/CoverDepicts, unless it
        // already appears in the body (then that appearance carries its credit).
        var cover = post.Cover;
        bool coverInBody = cover is not null && photos is not null
            && photos.Any(p => p.Url == cover.Url(cover.Largest));
        if ((photos is { Count: > 0 }) || (cover is not null && !coverInBody))
        {
            var images = new JsonArray(Absolute(image ?? SiteData.Profile.PhotoJpg));
            if (cover is not null && !coverInBody)
            {
                images.Add(Photo(new Site.Photos.PagePhoto(
                    cover.Url(cover.Largest), post.CoverAlt, null, post.CoverCredit, post.CoverDepicts), post));
            }
            foreach (var p in (photos ?? Array.Empty<Site.Photos.PagePhoto>()).Take(50))
            {
                // The cover appearing in the body inherits CoverCredit/
                // CoverDepicts for anything its own appearance didn't say.
                var photo = cover is not null && p.Url == cover.Url(cover.Largest)
                    ? p with { Credit = p.Credit ?? post.CoverCredit, Depicts = p.Depicts ?? post.CoverDepicts }
                    : p;
                images.Add(Photo(photo, post));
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
            ["caption"] = photo.Alt,
            ["name"] = photo.Alt,
            // Where to ask about using the photo; Google Images shows this as the
            // license link next to the credit line.
            ["acquireLicensePage"] = Origin + "/about",
            // credit="…" names the photographer; without it the author took the photo.
            // A named photographer is not the site's Person, so no @id for them.
            ["creator"] = string.IsNullOrWhiteSpace(photo.Credit)
                ? new JsonObject { ["@type"] = "Person", ["@id"] = Origin + "/#person", ["name"] = SiteData.Profile.Name }
                : new JsonObject { ["@type"] = "Person", ["name"] = photo.Credit },
            ["creditText"] = string.IsNullOrWhiteSpace(photo.Credit) ? SiteData.Profile.Name : photo.Credit,
            ["copyrightNotice"] = $"© {post.Published.Year} {(string.IsNullOrWhiteSpace(photo.Credit) ? SiteData.Profile.Name : photo.Credit)}",
        };
        // A photo under a moment with its own place is placed there. (Not "inside" the post's
        // place: the night bus out of Dhaka is part of a Bandarban trip but not in Bandarban.)
        if (photo.Place is { Length: > 0 } spot)
        {
            node["contentLocation"] = new JsonObject { ["@type"] = "Place", ["name"] = spot };
        }
        else if (post.Place is { Length: > 0 } place)
        {
            node["contentLocation"] = new JsonObject { ["@type"] = "Place", ["name"] = place };
        }
        // depicts="hasib": the author is in the photo, so Google Images can tie it to him
        // even when a friend pressed the shutter.
        if (string.Equals(photo.Depicts, "hasib", StringComparison.OrdinalIgnoreCase))
        {
            node["about"] = new JsonObject { ["@type"] = "Person", ["@id"] = Origin + "/#person", ["name"] = SiteData.Profile.Name };
        }
        return node;
    }

    /// <summary>
    /// A project page. A research project is a ScholarlyArticle; one with source on GitHub is
    /// SoftwareSourceCode; anything else (a film, a client site) a CreativeWork.
    /// </summary>
    public static string Project(ProjectDoc p, string? image)
    {
        string type = p.Paper is not null ? "ScholarlyArticle" : !string.IsNullOrEmpty(p.Github) ? "SoftwareSourceCode" : "CreativeWork";
        var node = new JsonObject
        {
            ["@context"] = "https://schema.org",
            ["@type"] = type,
            ["@id"] = Absolute(p.Link) + "#work",
            ["name"] = p.Name,
            ["headline"] = p.Name,
            ["description"] = p.Summary,
            ["url"] = Absolute(p.Link),
            ["mainEntityOfPage"] = Absolute(p.Link),
            ["inLanguage"] = "en",
            ["creator"] = Person(),
            ["image"] = Absolute(image ?? SiteData.Profile.PhotoJpg),
        };
        if (p.Year.Length == 4) node["dateCreated"] = p.Year;
        if (p.Stack.Count > 0) node["keywords"] = string.Join(", ", p.Stack);
        if (type == "SoftwareSourceCode")
        {
            node["codeRepository"] = p.Github;
            node["programmingLanguage"] = new JsonArray(p.Stack.Take(4).Select(x => (JsonNode)x).ToArray());
        }
        if (!string.IsNullOrEmpty(p.Live)) node["sameAs"] = p.Live;
        if (p.Paper is { } paper)
        {
            node["author"] = new JsonArray(paper.Authors.Select(a => (JsonNode)(Paper.IsMe(a, SiteData.Profile.Name)
                ? new JsonObject { ["@type"] = "Person", ["@id"] = Origin + "/#person", ["name"] = a }
                : new JsonObject { ["@type"] = "Person", ["name"] = a })).ToArray());
            if (paper.Abstract is { } abs) node["abstract"] = abs;
            if (paper.Venue is { } venue) node["publisher"] = new JsonObject { ["@type"] = "Organization", ["name"] = venue };
            var same = new[] { paper.DoiLink, paper.ArxivLink, paper.Pdf is null ? null : Absolute(paper.Pdf) }.Where(x => x is not null).Select(x => (JsonNode)x!).ToArray();
            if (same.Length > 0) node["sameAs"] = new JsonArray(same);
        }
        return Serialize(node);
    }

    /// <summary>
    /// A resource page: a Book for a book, a DigitalDocument for anything else, with the file
    /// as its download.
    /// </summary>
    public static string Resource(ResourceDoc r, string? image)
    {
        var node = new JsonObject
        {
            ["@context"] = "https://schema.org",
            ["@type"] = r.Type == "book" ? "Book" : "DigitalDocument",
            ["@id"] = Absolute(r.Link) + "#resource",
            ["name"] = r.Title,
            ["headline"] = r.Title,
            ["description"] = r.Summary,
            ["url"] = Absolute(r.Link),
            ["mainEntityOfPage"] = Absolute(r.Link),
            ["inLanguage"] = r.Language,
            ["author"] = Person(),
            ["isAccessibleForFree"] = true,
            ["image"] = Absolute(image ?? SiteData.Profile.PhotoJpg),
        };
        if (r.Published is { } published) node["datePublished"] = Lang.Iso(published);
        if (r.Updated is { } updated) node["dateModified"] = Lang.Iso(updated);
        if (r.Pages is { } pages && r.Type == "book") node["numberOfPages"] = pages;
        if (r.Version is { } version) node[r.Type == "book" ? "bookEdition" : "version"] = version;
        if (r.License is { } license) node["license"] = license;
        if (r.Tags.Count > 0) node["keywords"] = string.Join(", ", r.Tags);
        if (r.File is { } file)
        {
            var download = new JsonObject { ["@type"] = "DataDownload", ["contentUrl"] = Absolute(file) };
            if (r.Format.Length > 0) download["encodingFormat"] = r.Format == "PDF" ? "application/pdf" : r.Format;
            if (r.Bytes is { } bytes) download["contentSize"] = Site.Resources.Size(bytes);
            node["encoding"] = download;
            if (r.Type == "book") node["bookFormat"] = "https://schema.org/EBook";
        }
        return Serialize(node);
    }

    /// <summary>Where a page sits: Home › Section › Page, for the path Google shows in results.</summary>
    public static string Breadcrumbs(IEnumerable<(string Name, string Link)> trail) => Serialize(new JsonObject
    {
        ["@context"] = "https://schema.org",
        ["@type"] = "BreadcrumbList",
        ["itemListElement"] = new JsonArray(trail.Select((t, i) => (JsonNode)new JsonObject
        {
            ["@type"] = "ListItem",
            ["position"] = i + 1,
            ["name"] = t.Name,
            ["item"] = Absolute(t.Link),
        }).ToArray()),
    });

    private static JsonObject Ref(Post p) => new()
    {
        ["@type"] = "BlogPosting",
        ["@id"] = Absolute(p.Link),
        ["inLanguage"] = p.Lang,
    };

    // "</" inside a <script> block would end it early, so it is escaped.
    private static string Serialize(JsonNode node) => node.ToJsonString(Options).Replace("</", "<\\/");
}
