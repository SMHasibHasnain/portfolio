using Statiq.Common;
using Statiq.Core;

namespace Site.Pipelines;

/// <summary>
/// Writes each published resource's cover, drawn from the first page of its PDF
/// (src/ResourceCovers.cs), next to the PDF: /resources/x.pdf gets /resources/x.cover-240.webp
/// and /resources/x.cover-480.webp. A resource with its own Cover picture, a file that isn't a
/// PDF on this site, or a draft that isn't being built gets none.
/// </summary>
public sealed class ResourceCoverPipeline : Pipeline
{
    public ResourceCoverPipeline()
    {
        Dependencies.Add(nameof(Statiq.Web.Pipelines.Content));

        ProcessModules = new ModuleList
        {
            new ExecuteConfig(Config.FromContext(context =>
            {
                var content = context.Outputs.FromPipeline(nameof(Statiq.Web.Pipelines.Content));
                var documents = new List<IDocument>();
                foreach (ResourceDoc r in Resources.All(content).Where(r => r.HasPageCover).DistinctBy(r => r.File))
                {
                    foreach (int width in ResourceCovers.Widths)
                    {
                        if (ResourceCovers.File(r.LocalFile!, width) is not { } cached)
                        {
                            context.LogWarning(null, $"{r.File}: its first page could not be drawn as a cover");
                            continue;
                        }
                        documents.Add(context.CreateDocument(
                            new NormalizedPath(ResourceCovers.Url(r.File!, width).TrimStart('/')),
                            context.GetContentProvider(File.OpenRead(cached), "image/webp")));
                    }
                }
                return (object)documents;
            })),
        };

        OutputModules = new ModuleList { new WriteFiles() };
    }
}
