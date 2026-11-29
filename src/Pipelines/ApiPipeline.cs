using System.Text.Encodings.Web;
using System.Text.Json;
using Statiq.Common;
using Statiq.Core;

namespace Site.Pipelines;

/// <summary>
/// The "For machines" part of the site: plain JSON that a recruiter's script (or a
/// curious developer with curl) can read.
///
///   /api/me.json     who I am, built from data/profile.yml
///   /api/posts.json  every published post, with language and translation links
/// </summary>
public sealed class ApiPipeline : Pipeline
{
    private static readonly JsonSerializerOptions Json = new()
    {
        WriteIndented = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
    };

    public ApiPipeline()
    {
        Dependencies.Add(nameof(Statiq.Web.Pipelines.Content));

        ProcessModules = new ModuleList
        {
            new ExecuteConfig(Config.FromContext(context => (object)new[]
            {
                context.CreateDocument(
                    new NormalizedPath("api/me.json"),
                    context.GetContentProvider(Me(), MediaTypes.Json)),
                context.CreateDocument(
                    new NormalizedPath("api/posts.json"),
                    context.GetContentProvider(Posts(context.Outputs.FromPipeline(nameof(Statiq.Web.Pipelines.Content))), MediaTypes.Json)),
            })),
        };

        OutputModules = new ModuleList { new WriteFiles() };
    }

    private static string Me()
    {
        Profile p = SiteData.Profile;
        return JsonSerializer.Serialize(new
        {
            name = p.Name,
            role = p.Role,
            stack = p.Stack,
            city = p.City,
            available = p.Available ? "now" : "not right now",
            email = p.Email,
            github = p.Github.Replace("https://", ""),
            linkedin = p.Linkedin.Replace("https://", "").Replace("www.", ""),
            research = p.ResearchLinks.ToDictionary(l => l.Label.Replace(" ", "").ToLowerInvariant(), l => l.Url.Replace("https://", "").Replace("www.", "")),
            cv = Seo.Absolute(p.Cv),
            writing = Seo.Absolute("/api/posts.json"),
        }, Json) + "\n";
    }

    private static string Posts(IEnumerable<IDocument> content)
    {
        var posts = Writing.All(content).Select(post => new
        {
            title = post.Title,
            url = Seo.Absolute(post.Link),
            kind = post.Kind,
            category = post.Category,
            lang = post.Lang,
            published = Lang.Iso(post.Published),
            updated = post.Updated is { } u ? Lang.Iso(u) : null,
            tags = post.Tags,
            translations = Writing.TranslationsOf(post, content).Select(t => new { lang = t.Lang, url = Seo.Absolute(t.Link) }),
        });

        return JsonSerializer.Serialize(posts, Json) + "\n";
    }
}
