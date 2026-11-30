using System.Text.RegularExpressions;
using Site.Photos;
using Statiq.Common;
using Statiq.Core;

namespace Site.Pipelines;

/// <summary>
/// Writes the WebP files that published pages point at, from .img-cache/ (the photo
/// shortcodes made them while the content was rendered), plus each cover photo's
/// social card. Only referenced files are
/// written, so a draft's photos stay off the site until the draft goes out, and the
/// originals in photos/ are never copied at all.
/// </summary>
public sealed partial class PhotoPipeline : Pipeline
{
    [GeneratedRegex(@"/photos/([a-z0-9][a-z0-9_.-]*)/([a-z0-9-]+)-(\d+\.webp)")]
    private static partial Regex PhotoUrl();

    public PhotoPipeline()
    {
        Dependencies.Add(nameof(Statiq.Web.Pipelines.Content));

        ProcessModules = new ModuleList
        {
            new ExecuteConfig(Config.FromContext(async context =>
            {
                var content = context.Outputs.FromPipeline(nameof(Statiq.Web.Pipelines.Content));
                var urls = new SortedSet<string>(StringComparer.Ordinal);
                foreach (IDocument doc in content.Where(d => d.Destination.Extension == ".html"))
                {
                    string html = await doc.GetContentStringAsync();
                    foreach (Match m in PhotoUrl().Matches(html))
                    {
                        urls.Add(m.Value);
                    }

                    // The cover is drawn by the layout, which runs after this, so its files
                    // are added here rather than found in the HTML.
                    if (doc.Source.Extension == ".md" && Post.From(doc).Cover is { } cover)
                    {
                        urls.UnionWith(cover.Widths.Select(cover.Url));
                    }
                }

                var documents = new List<IDocument>();
                foreach (string url in urls)
                {
                    string cached = Path.Combine(PhotoLibrary.CacheRoot, url["/photos/".Length..].Replace('/', Path.DirectorySeparatorChar));
                    if (!File.Exists(cached))
                    {
                        context.LogWarning(null, $"A page links to {url}, but it was never made");
                        continue;
                    }

                    documents.Add(context.CreateDocument(
                        new NormalizedPath(url.TrimStart('/')),
                        context.GetContentProvider(File.OpenRead(cached), "image/webp")));
                }

                foreach (var (folder, file) in PhotoLibrary.Originals().Where(o => PhotoLibrary.HasCameraName(o.File)))
                {
                    context.LogWarning(null, $"photos/{folder}/{Path.GetFileName(file)}: rename it to say what's in it (e.g. sajek-sunrise-clouds.jpg). The name becomes its URL, and search engines read it");
                }

                // The profile photo's small copy, for the home page's srcset.
                string photo = SiteData.Profile.Photo;
                if (!string.IsNullOrWhiteSpace(photo) && ProfilePhoto.HasSmall(photo))
                {
                    documents.Add(context.CreateDocument(
                        new NormalizedPath(ProfilePhoto.SmallUrl(photo).TrimStart('/')),
                        context.GetContentProvider(new MemoryStream(ProfilePhoto.MakeSmall(photo)), "image/webp")));
                }

                context.LogInformation(null, $"{documents.Count} photo files ready");
                return (object)documents;
            })),
        };

        OutputModules = new ModuleList { new WriteFiles() };
    }
}
