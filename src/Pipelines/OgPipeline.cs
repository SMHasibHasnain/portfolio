using Site.Og;
using Statiq.Common;
using Statiq.Core;

namespace Site.Pipelines;

/// <summary>
/// A social card (og:image) for every post and project, plus one for the site itself,
/// written to /og/&lt;page path&gt;.png. Cards are cached in .og-cache/ by a hash of
/// everything drawn on them, so an unchanged post is never re-drawn.
/// A post with its own "Image:" in front matter gets no generated card, and neither does
/// a photo story with a CoverPhoto: its card is a crop of that photo (src/Photos).
/// </summary>
public sealed class OgPipeline : Pipeline
{
    public OgPipeline()
    {
        Dependencies.Add(nameof(Statiq.Web.Pipelines.Content));

        ProcessModules = new ModuleList
        {
            new ExecuteConfig(Config.FromContext(context =>
            {
                var content = context.Outputs.FromPipeline(nameof(Statiq.Web.Pipelines.Content));
                string root = Directory.GetCurrentDirectory();
                string cacheDir = Path.Combine(root, ".og-cache");
                Directory.CreateDirectory(cacheDir);

                using var renderer = new OgRenderer(
                    Path.Combine(root, "og", "fonts"),
                    Path.Combine(root, "input", "assets", "icons"),
                    Path.Combine(root, "input", "_partials", "_Icons.cshtml"));

                var cards = Cards(content).ToList();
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

    private static IEnumerable<(string Link, OgCard Card)> Cards(IEnumerable<IDocument> content)
    {
        Profile me = SiteData.Profile;
        yield return ("/", new OgCard(me.Headline, "Backend developer in Dhaka. Portfolio and notebook: tech, life and notes.", "en", "page", "hey, I'm Hasib", "#2652b8", "#d-terminal", me.Name));

        foreach (Post post in Writing.All(content).Where(p => !p.Document.ContainsKey(SiteKeys.Image) && p.CoverPhoto is null))
        {
            string section = Lang.T("sec." + post.Section, post.Lang);
            string label = post.Topic is { } t ? $"{section.ToLowerInvariant()} · {t.NameIn(post.Lang)}" : section.ToLowerInvariant();
            string meta = Lang.Date(post.Published, post.Lang);
            yield return (post.Link, new OgCard(post.Title, post.Description, post.Lang, post.Section, label, Og.Accent(post.Section), post.Icon.Value, meta));
        }

        foreach (ProjectDoc p in Projects.All(content).Where(p => p.Cover is null))
        {
            yield return (p.Link, new OgCard(p.Name, p.Summary, "en", "project", $"case study · {p.Type.Label.ToLowerInvariant()}", Og.Accent("project-" + p.Type.Key), p.Type.Icon, p.Context));
        }
    }
}

/// <summary>Where a page's card lives, and the accent colour per section.</summary>
public static class Og
{
    public static string PathFor(string link)
    {
        string path = link.Trim('/');
        return "/og/" + (path.Length == 0 ? "index" : path) + ".png";
    }

    public static string Accent(string kind) => kind switch
    {
        "life" => "#b5533c",
        "notes" => "#8a6a12",
        "project-webapp" => "#3b7d6e",
        "project-client" => "#a8742a",
        "project-tool" => "#23201b",
        "project-creative" => "#9b3b52",
        "project-lab" => "#3f8a3a",
        _ => "#2652b8",
    };
}
