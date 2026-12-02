using Statiq.Common;

namespace Site;


/// <summary>A project, read from the front matter of input/work/&lt;slug&gt;.md.</summary>
public sealed record ProjectDoc(
    IDocument Document,
    string Slug,
    string Name,
    ProjectType Type,
    string Context,
    string Year,
    string Status,
    string Summary,
    IReadOnlyList<string> Highlights,
    IReadOnlyList<string> Stack,
    IReadOnlyList<KeyValuePair<string, string>> Facts,
    string? Github,
    string? Live,
    string? Proof,
    string? ProofLink,
    string? Cover,
    string? Command,
    string? Quote,
    string? QuoteBy,
    bool Featured,
    int Order,
    bool Draft,
    Paper? Paper = null)
{
    public string Link => Seo.Link(Document);

    // Bangla versions from front matter (ContextBn, SummaryBn, HighlightsBn, ProofBn), else English.
    public string ContextIn(string lang) => Pick(lang, "ContextBn", Context);
    public string SummaryIn(string lang) => Pick(lang, "SummaryBn", Summary);
    public string? ProofIn(string lang) => Proof is null ? null : Pick(lang, "ProofBn", Proof);
    public IReadOnlyList<string> HighlightsIn(string lang) =>
        lang == "bn" && Document.GetList<string>("HighlightsBn") is { Count: > 0 } bn ? bn : Highlights;

    /// <summary>
    /// The pictures on the project's card, in order (front matter: Images, a list of paths like
    /// /assets/work/x.webp; a single Image works too). The card slides through them while the
    /// cursor rests on it. A smaller copy beside each, named x-640.webp, goes to narrow screens.
    /// </summary>
    public IReadOnlyList<ProjectShot> Images => _images ??= (
        Document.GetList<string>("Images") is { Count: > 0 } list ? list
        : Document.GetString("Image") is { Length: > 0 } one ? new[] { one }
        : Array.Empty<string>())
        .Where(i => !string.IsNullOrWhiteSpace(i))
        .Select(i => ProjectShot.From(i.Trim()))
        .ToList();

    private IReadOnlyList<ProjectShot>? _images;

    /// <summary>Alt text for picture n (1-based): ImageAlts in front matter, else "Name, screenshot".</summary>
    public string ImageAltIn(int n, string lang) =>
        Document.GetList<string>("ImageAlts") is { } alts && alts.Count >= n && alts[n - 1] is { Length: > 0 } a
            ? a
            : Lang.T("project.screenshot", lang, ("name", Name)) + (Images.Count > 1 ? $" {Site.Lang.Digits(n, lang)}" : "");

    private string Pick(string lang, string key, string fallback) =>
        lang == "bn" && Document.GetString(key) is { Length: > 0 } value ? value : fallback;
}

public static class Projects
{
    /// <summary>The project types, from data/project-types.yml.</summary>
    public static IReadOnlyList<ProjectType> Types => SiteData.ProjectTypes.Types;

    public static ProjectType TypeOf(string? key) =>
        Types.FirstOrDefault(t => t.Key == key) ?? Types[0];

    public static IReadOnlyList<ProjectDoc> All(IEnumerable<IDocument> content) => content
        .Where(d => d.GetString(SiteKeys.Kind) == "project" && d.Source.Extension == ".md")
        .Select(From)
        .OrderBy(p => p.Order)
        .ThenByDescending(p => p.Year)
        .ToList();

    public static ProjectDoc? Find(string? slug, IEnumerable<IDocument> content) =>
        slug is null ? null : All(content).FirstOrDefault(p => p.Slug == slug);

    /// <summary>Posts that belong to a project's build log (front matter: <c>Project: slug</c>).</summary>
    public static IReadOnlyList<Post> LogOf(ProjectDoc project, IEnumerable<IDocument> content) =>
        Writing.All(content).Where(p => p.Project == project.Slug).OrderBy(p => p.Published).ToList();

    public static ProjectDoc From(IDocument doc) => new(
        doc,
        doc.Source.FileNameWithoutExtension.ToString(),
        doc.GetString(Keys.Title, ""),
        TypeOf(doc.GetString("Type")),
        doc.GetString("Context", ""),
        doc.GetString("Year", ""),
        doc.GetString("Status", ""),
        doc.GetString("Summary") ?? doc.GetString(WebKeys.Description, ""),
        doc.GetList<string>("Highlights") ?? (IReadOnlyList<string>)Array.Empty<string>(),
        doc.GetList<string>("Stack") ?? (IReadOnlyList<string>)Array.Empty<string>(),
        ReadFacts(doc),
        doc.GetString("Github"),
        doc.GetString("Live"),
        doc.GetString("Proof"),
        doc.GetString("ProofLink"),
        doc.GetString("Cover"),
        doc.GetString("Command"),
        doc.GetString("Quote"),
        doc.GetString("QuoteBy"),
        doc.GetBool("Featured"),
        doc.GetInt("Order", 100),
        doc.GetBool(SiteKeys.Draft),
        Paper.From(doc));

    // Facts is a list of "Key: Value" strings. (Statiq drops nested YAML maps from front
    // matter, so a list of strings is the dependable shape.) Split at the first colon.
    private static IReadOnlyList<KeyValuePair<string, string>> ReadFacts(IDocument doc) =>
        (doc.GetList<string>("Facts") ?? (IReadOnlyList<string>)Array.Empty<string>())
            .Select(f => f.Split(':', 2))
            .Select(parts => new KeyValuePair<string, string>(parts[0].Trim(), parts.Length > 1 ? parts[1].Trim() : ""))
            .ToList();
}

/// <summary>
/// The paper behind a research project (Type: research). Every field is optional, so a
/// paper can go up while it is still being written and fill in as it moves along.
/// </summary>
public sealed record Paper(
    IReadOnlyList<string> Authors,
    string? Venue,
    string Status,
    string? Abstract,
    string? Pdf,
    string? Arxiv,
    string? Doi,
    string? Code,
    string? Dataset,
    string? Bibtex)
{
    /// <summary>
    /// How a Status reads on the page: "paper.status.&lt;value&gt;" in data/strings/*.yml
    /// (in-progress, under-review, accepted, published, preprint); any other value is shown as written.
    /// </summary>
    public static string StatusLabelFor(string status, string lang) =>
        Lang.Has("paper.status." + status, lang) ? Lang.T("paper.status." + status, lang) : status;

    public string StatusLabel => StatusLabelFor(Status, "en");

    public string StatusLabelIn(string lang) => StatusLabelFor(Status, lang);

    public string? ArxivLink => LinkFor(Arxiv);
    public string? DoiLink => LinkFor(Doi);

    /// <summary>
    /// A link from whatever front matter gives: a full URL as it is, an arXiv id
    /// (2501.01234, hep-th/9901001) to arxiv.org, a DOI (10.1145/...) to doi.org.
    /// </summary>
    public static string? LinkFor(string? value) => value switch
    {
        null or "" => null,
        _ when value.StartsWith("http") => value,
        _ when value.StartsWith("10.") => $"https://doi.org/{value}",
        _ => $"https://arxiv.org/abs/{value}",
    };

    /// <summary>True when an author line names the site's author, so the page can set it in bold.</summary>
    public static bool IsMe(string author, string me) =>
        author.Replace(".", "").Replace(" ", "").Equals(me.Replace(".", "").Replace(" ", ""), StringComparison.OrdinalIgnoreCase);

    public static Paper? From(IDocument doc)
    {
        if (Projects.TypeOf(doc.GetString("Type")).LookOrKey != "research") return null;
        // An empty "Pdf:" line in front matter means "not yet", not a link to nowhere.
        string? Get(string key) => doc.GetString(key) is { } v && !string.IsNullOrWhiteSpace(v) ? v.Trim() : null;
        return new(
            doc.GetList<string>("Authors") ?? (IReadOnlyList<string>)Array.Empty<string>(),
            Get("Venue"),
            Get("Status") ?? "in-progress",
            Get("Abstract"),
            Get("Pdf"),
            Get("Arxiv"),
            Get("Doi"),
            Get("Code"),
            Get("Dataset"),
            Get("Bibtex"));
    }
}

/// <summary>
/// Someone else's paper that a post is about (the "Reading papers" series, or any post).
/// Flat front matter keys, because Statiq drops nested maps: PaperTitle, PaperAuthors,
/// PaperVenue, PaperYear, PaperLink (URL, arXiv id or DOI) and PaperCode.
/// </summary>
public sealed record PaperRef(string Title, IReadOnlyList<string> Authors, string? Venue, string? Year, string? Link, string? Code)
{
    /// <summary>"Vaswani, Shazeer and 6 others" — long author lists stay one line.</summary>
    public string AuthorLine(string lang) => Authors.Count switch
    {
        0 => "",
        <= 3 => string.Join(", ", Authors),
        _ => Lang.T("paper.authors.more", lang, ("first", Authors[0]), ("second", Authors[1]), ("n", Authors.Count - 2)),
    };

    public static PaperRef? From(IDocument doc)
    {
        string? Get(string key) => doc.GetString(key) is { } v && !string.IsNullOrWhiteSpace(v) ? v.Trim() : null;
        if (Get("PaperTitle") is not { } title) return null;
        return new(
            title,
            doc.GetList<string>("PaperAuthors") ?? (IReadOnlyList<string>)Array.Empty<string>(),
            Get("PaperVenue"),
            Get("PaperYear"),
            Paper.LinkFor(Get("PaperLink")),
            Get("PaperCode"));
    }
}

/// <summary>One picture on a project card: its URL, the smaller copy (if any), and its size.</summary>
public sealed record ProjectShot(string Src, string? Srcset, int? Width, int? Height)
{
    public static ProjectShot From(string src)
    {
        string? file = src.StartsWith("http") ? null : Path.Combine(Directory.GetCurrentDirectory(), "input", src.TrimStart('/'));
        var size = file is not null && File.Exists(file) ? ResourceCovers.SizeOf(file) : null;
        string? srcset = null;
        if (file is not null && size is { } sz)
        {
            string ext = Path.GetExtension(src);
            if (File.Exists(file[..^ext.Length] + "-640" + ext))
                srcset = $"{src[..^ext.Length]}-640{ext} 640w, {src} {sz.Width}w";
        }
        return new(src, srcset, size?.Width, size?.Height);
    }
}

/// <summary>Model for the _Projects partial.</summary>
public sealed record ProjectList(bool FeaturedOnly, string Lang = "en");
