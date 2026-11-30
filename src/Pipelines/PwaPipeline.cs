using System.Text.Encodings.Web;
using System.Text.Json;
using Statiq.Common;
using Statiq.Core;

namespace Site.Pipelines;

/// <summary>
/// What makes the site installable and readable offline (see src/Pwa.cs):
///
///   manifest.webmanifest   name, colours and icons for "Add to home screen"
///   icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png   drawn from input/_favicon.svg
///   sw.js                  the service worker, from input/_sw.js, with this build's version and
///                          the files it saves on install filled in
///
/// With Pwa: false in settings.yml only sw.js is written, as one that empties its caches and
/// unregisters itself, so browsers that installed the site before let go of it.
/// </summary>
public sealed class PwaPipeline : Pipeline
{
    private const string VersionMarker = "__VERSION__";
    private const string PrecacheMarker = "/*__PRECACHE__*/[]";

    private static readonly JsonSerializerOptions Json = new()
    {
        WriteIndented = true,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
    };

    public PwaPipeline()
    {
        ProcessModules = new ModuleList
        {
            new ExecuteConfig(Config.FromContext(context =>
            {
                if (!Pwa.Enabled)
                {
                    return (object)new[] { Text(context, "sw.js", Uninstall, "text/javascript") };
                }

                ThemeData theme = SiteData.Theme;
                string favicon = ThemePipeline.Favicon(theme);
                var paper = theme.Color("paper");
                var icons = new (string File, int Size, bool FullBleed)[]
                {
                    ("icon-192.png", 192, false),
                    ("icon-512.png", 512, false),
                    ("icon-maskable-512.png", 512, true),
                    ("apple-touch-icon.png", 180, true),
                };

                var documents = icons
                    .Select(i => context.CreateDocument(
                        new NormalizedPath(i.File),
                        context.GetContentProvider(new MemoryStream(Pwa.Icon(favicon, i.Size, i.FullBleed, paper)), MediaTypes.Png)))
                    .ToList();
                documents.Add(Text(context, "manifest.webmanifest", Manifest(theme), "application/manifest+json"));
                documents.Add(Text(context, "sw.js", Worker(), "text/javascript"));
                return documents;
            })),
        };

        OutputModules = new ModuleList { new WriteFiles() };
    }

    private static IDocument Text(IExecutionContext context, string path, string text, string mediaType) =>
        context.CreateDocument(new NormalizedPath(path), context.GetContentProvider(text, mediaType));

    private static string Manifest(ThemeData theme)
    {
        Profile me = SiteData.Profile;
        string paper = theme.LightValue("paper");
        return JsonSerializer.Serialize(new Dictionary<string, object>
        {
            ["id"] = "/",
            ["name"] = me.Name,
            ["short_name"] = me.ShortName.Length > 0 ? me.ShortName : me.Name,
            ["description"] = IExecutionContext.Current?.Settings.GetString("SiteDescription", "") ?? "",
            ["lang"] = "en",
            ["dir"] = "ltr",
            ["start_url"] = "/",
            ["scope"] = "/",
            ["display"] = "standalone",
            ["background_color"] = paper,
            ["theme_color"] = paper,
            ["icons"] = new object[]
            {
                new { src = "/icon-192.png", sizes = "192x192", type = "image/png", purpose = "any" },
                new { src = "/icon-512.png", sizes = "512x512", type = "image/png", purpose = "any" },
                new { src = "/icon-maskable-512.png", sizes = "512x512", type = "image/png", purpose = "maskable" },
                new { src = "/favicon.svg", sizes = "any", type = "image/svg+xml", purpose = "any" },
            },
        }, Json) + "\n";
    }

    /// <summary>input/_sw.js with the version and the install-time file list filled in.</summary>
    private static string Worker()
    {
        string template = File.ReadAllText(Path.Combine(Directory.GetCurrentDirectory(), "input", "_sw.js"));
        if (!template.Contains(VersionMarker) || !template.Contains(PrecacheMarker))
        {
            throw new InvalidOperationException($"input/_sw.js has lost {VersionMarker} or {PrecacheMarker}.");
        }

        // What a first visit leaves behind, in any language: the offline pages, the stylesheets,
        // the script and the icons. Fonts and pages are saved as they are used, so a Bangla reader
        // never downloads the Latin fonts just for having visited.
        var precache = Lang.Languages.Select(l => l == "en" ? "/offline" : $"/{l}/offline").ToList();
        precache.AddRange(new[] { "/css/fonts.css", "/css/site.css", "/js/site.js" }.Select(Pwa.Asset));
        precache.AddRange(new[] { "/favicon.svg", "/icon-192.png" });

        return template
            .Replace(VersionMarker, Pwa.Version)
            .Replace(PrecacheMarker, JsonSerializer.Serialize(precache, Json));
    }

    private const string Uninstall = """
        // Pwa is off in settings.yml: forget everything this site saved, then step aside.
        self.addEventListener('install', () => self.skipWaiting());
        self.addEventListener('activate', (event) => {
          event.waitUntil((async () => {
            for (const name of await caches.keys()) await caches.delete(name);
            await self.registration.unregister();
          })());
        });

        """;
}
