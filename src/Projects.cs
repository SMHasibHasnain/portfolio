using Statiq.Common;

namespace Site;

/// <summary>
/// A kind of project. Each one has its own look on cards and on its case study page
/// (see "Project types" in site.css), so a film doesn't wear an API's clothes.
/// </summary>
public sealed record ProjectType(string Key, string Label, string Hand, string Icon, string LabelBn = "", string HandBn = "")
{
    public string LabelIn(string lang) => lang == "bn" && LabelBn.Length > 0 ? LabelBn : Label;
    public string HandIn(string lang) => lang == "bn" && HandBn.Length > 0 ? HandBn : Hand;
}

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

    private string Pick(string lang, string key, string fallback) =>
        lang == "bn" && Document.GetString(key) is { Length: > 0 } value ? value : fallback;
}

public static class Projects
{
    public static readonly IReadOnlyList<ProjectType> Types =
    [
        new("backend", "Backend and APIs", "spec sheet", "#i-rest", "ব্যাকএন্ড ও API", "স্পেক শিট"),
        new("webapp", "Web apps", "shipped", "#i-out", "ওয়েব অ্যাপ", "লাইভ"),
        new("client", "Client work", "client file", "#i-box", "ক্লায়েন্টের কাজ", "ক্লায়েন্ট ফাইল"),
        new("tool", "Tools and libraries", "a tool", "#i-plug", "টুলস ও লাইব্রেরি", "একটা টুল"),
        new("creative", "Creative", "off screen", "#i-film", "সৃজনশীল কাজ", "পর্দার বাইরে"),
        new("lab", "Experiments", "lab notes", "#i-flask", "এক্সপেরিমেন্ট", "ল্যাব নোট"),
        new("research", "Research", "paper", "#i-paper", "গবেষণা", "পেপার"),
    ];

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
    /// <summary>The front matter values Status accepts, with how each one reads on the page.</summary>
    public static readonly IReadOnlyDictionary<string, string> Statuses = new Dictionary<string, string>
    {
        ["in-progress"] = "In progress",
        ["under-review"] = "Under review",
        ["accepted"] = "Accepted",
        ["published"] = "Published",
        ["preprint"] = "Preprint",
    };

    public string StatusLabel => Statuses.TryGetValue(Status, out var label) ? label : Status;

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
        if (doc.GetString("Type") != "research") return null;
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
        _ => lang == "bn"
            ? $"{Authors[0]}, {Authors[1]} ও আরও {Lang.Digits(Authors.Count - 2, lang)} জন"
            : $"{Authors[0]}, {Authors[1]} and {Authors.Count - 2} others",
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

/// <summary>Model for the _Projects partial.</summary>
public sealed record ProjectList(bool FeaturedOnly, string Lang = "en");
