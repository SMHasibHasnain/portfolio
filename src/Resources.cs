using Statiq.Common;

namespace Site;

/// <summary>
/// Something to download: a book, notes, slides, a cheat sheet. Like posts, each language has its own:
/// input/resources/&lt;slug&gt;.md is an English page, input/bn/resources/&lt;slug&gt;.md a Bangla one,
/// each with its file beside it (&lt;slug&gt;.pdf) or wherever File says. Two versions of the same
/// resource share a Translation key. See input/resources/_directory.yml for the front matter.
/// </summary>
public sealed record ResourceDoc(
    IDocument Document,
    string Slug,
    string Title,
    string Type,
    string Summary,
    string? File,
    string? Read,
    string Format,
    string? LocalFile,
    long? Bytes,
    int? Pages,
    string Lang,
    string Language,
    string? Cover,
    string? Version,
    string? License,
    DateTime? Published,
    DateTime? Updated,
    IReadOnlyList<string> Tags,
    bool Featured,
    int Order,
    bool Draft)
{
    public string Link => Seo.Link(Document);

    /// <summary>
    /// The cover at a width: its own Cover picture, or the first page of its PDF (drawn by
    /// ResourceCovers, written next to the PDF by ResourceCoverPipeline). Null means a drawn cover.
    /// </summary>
    public string? CoverAt(int width) =>
        Cover ?? (HasPageCover ? ResourceCovers.Url(File!, width) : null);

    /// <summary>The cover comes from the first page of a PDF on this site.</summary>
    public bool HasPageCover => Cover is null && Format == "PDF" && LocalFile is not null && ResourceCovers.Available;

    /// <summary>The cover as a file on disk (for the social card), or null.</summary>
    public string? CoverFile => Cover is { } c
        ? (c.StartsWith("http") ? null : Path.Combine(Directory.GetCurrentDirectory(), "input", c.TrimStart('/')))
        : HasPageCover ? ResourceCovers.File(LocalFile!, ResourceCovers.Widths[^1]) : null;

    /// <summary>The file is on this site (so the browser can save it with a download attribute).</summary>
    public bool IsLocal => File is { } f && f.StartsWith('/');

    /// <summary>Links the English and Bangla versions of one resource (front matter: Translation).</summary>
    public string? Translation => Document.GetString("Translation");

    /// <summary>"2.4 MB", with the page's digits.</summary>
    public string? Size => Bytes is not { } b ? null : Site.Lang.Digits(Resources.Size(b), Lang);

    /// <summary>Its kind, as "rtype.&lt;key&gt;" in data/strings/*.yml says, or as written.</summary>
    public string TypeLabel =>
        Site.Lang.Has("rtype." + Type, Lang) ? Site.Lang.T("rtype." + Type, Lang) : Type;

    /// <summary>The language the file is written in, named in the page's language ("Bangla", "ইংরেজি").</summary>
    public string LanguageLabel =>
        Site.Lang.Has("lang.nameIn." + Language, Lang) ? Site.Lang.T("lang.nameIn." + Language, Lang) : Language;
}

public static class Resources
{
    /// <summary>File kinds looked for beside a resource's .md when its front matter names no File.</summary>
    private static readonly string[] Extensions = { ".pdf", ".epub", ".zip", ".docx", ".pptx", ".xlsx" };

    /// <summary>The resources with pages in one language.</summary>
    public static IReadOnlyList<ResourceDoc> In(IEnumerable<IDocument> content, string lang) =>
        All(content).Where(r => r.Lang == lang).ToList();

    /// <summary>
    /// Resources in the other language that have no version in this one: the list page points
    /// at them instead of mixing them in.
    /// </summary>
    public static IReadOnlyList<ResourceDoc> OnlyIn(IEnumerable<IDocument> content, string other, string lang)
    {
        var here = In(content, lang).Select(r => r.Translation).Where(t => t is not null).ToHashSet();
        return In(content, other).Where(r => r.Translation is null || !here.Contains(r.Translation)).ToList();
    }

    public static IReadOnlyList<ResourceDoc> All(IEnumerable<IDocument> content) => content
        .Where(d => d.GetString(SiteKeys.Kind) == "resource" && d.Source.Extension == ".md")
        .Select(From)
        .OrderBy(r => r.Order)
        .ThenByDescending(r => r.Updated ?? r.Published ?? DateTime.MinValue)
        .ToList();

    public static ResourceDoc From(IDocument doc)
    {
        string slug = doc.Source.FileNameWithoutExtension.ToString();
        string lang = doc.GetString(SiteKeys.InLanguage, "en");
        string? Get(string key) => doc.GetString(key) is { } v && !string.IsNullOrWhiteSpace(v) ? v.Trim() : null;

        string? file = Get("File") ?? Beside(doc, slug);
        string? local = file is not null && file.StartsWith('/') ? LocalPath(file) : null;
        long? bytes = local is not null && System.IO.File.Exists(local) ? new FileInfo(local).Length : null;
        if (file is not null && local is not null && bytes is null)
        {
            throw new InvalidOperationException($"{doc.Source}: File {file} is not in input/. Put it at input{file}, or give File a full URL.");
        }

        string format = Get("Format") ?? (file is null ? "" : Path.GetExtension(new Uri(new Uri("https://x"), file).AbsolutePath).TrimStart('.').ToUpperInvariant());

        return new(
            doc,
            slug,
            doc.GetString(Keys.Title, slug),
            Get("Type") ?? "book",
            Get("Summary") ?? doc.GetString(WebKeys.Description, ""),
            file,
            Get("Read"),
            format,
            bytes is null ? null : local,
            bytes,
            doc.ContainsKey("Pages") ? doc.GetInt("Pages") : format == "PDF" && bytes is not null ? ResourceCovers.Pages(local!) : null,
            lang,
            Get("Language") ?? lang,
            Get("Cover"),
            Get("Version"),
            Get("License"),
            doc.ContainsKey("Published") ? doc.GetDateTime("Published") : null,
            doc.ContainsKey("Updated") ? doc.GetDateTime("Updated") : null,
            doc.GetList<string>("Tags") ?? (IReadOnlyList<string>)Array.Empty<string>(),
            doc.GetBool("Featured"),
            doc.GetInt("Order", 100),
            doc.GetBool(SiteKeys.Draft));
    }

    /// <summary>"/resources/&lt;slug&gt;.pdf" when such a file sits beside the .md, else nothing.</summary>
    private static string? Beside(IDocument doc, string slug)
    {
        string? dir = doc.Source.Parent.FullPath;
        if (dir is null) return null;
        string? ext = Extensions.FirstOrDefault(e => System.IO.File.Exists(Path.Combine(dir, slug + e)));
        if (ext is null) return null;
        string folder = Path.GetRelativePath(Path.Combine(Directory.GetCurrentDirectory(), "input"), dir).Replace('\\', '/');
        return $"/{folder}/{slug}{ext}";
    }

    private static string LocalPath(string link) =>
        Path.Combine(Directory.GetCurrentDirectory(), "input", Uri.UnescapeDataString(link.Split('?', '#')[0]).TrimStart('/'));

    /// <summary>A file size people read: "840 KB", "2.4 MB".</summary>
    public static string Size(long bytes) => bytes switch
    {
        < 1024 => $"{bytes} B",
        < 1024 * 1024 => $"{Math.Round(bytes / 1024.0):0} KB",
        _ => $"{bytes / (1024.0 * 1024.0):0.#} MB",
    };
}

/// <summary>Model for the _ResourceCover partial: the cover picture, or one drawn from the title.</summary>
public sealed record ResourceCover(ResourceDoc Resource, bool Large = false);
