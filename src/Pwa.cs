using System.Security.Cryptography;
using System.Text;
using SkiaSharp;
using Statiq.Common;
using Svg.Skia;

namespace Site;

/// <summary>
/// The site as an installable, offline-capable app: the "Pwa" switch in settings.yml, the version
/// that stylesheets and scripts carry in their links (so a browser or the service worker never keeps
/// an old copy), and the home-screen icons drawn from input/_favicon.svg.
/// src/Pipelines/PwaPipeline.cs writes manifest.webmanifest, the icons and sw.js.
/// </summary>
public static class Pwa
{
    private static readonly object Gate = new();
    private static string? _version;

    /// <summary>settings.yml "Pwa". Off, the site ships a sw.js that removes itself from browsers that installed it.</summary>
    public static bool Enabled => IExecutionContext.Current?.Settings.GetBool("Pwa", true) ?? true;

    /// <summary>Forget the version; the next build works it out again. Called before every build.</summary>
    public static void Reload()
    {
        lock (Gate) { _version = null; }
    }

    /// <summary>
    /// A short hash of everything the stylesheets, scripts and offline pages are made from. It changes
    /// when any of them could have changed, which makes browsers fetch them afresh and the service
    /// worker replace its saved copies.
    /// </summary>
    public static string Version
    {
        get
        {
            lock (Gate)
            {
                return _version ??= Compute();
            }
        }
    }

    /// <summary>A stylesheet or script link with the version on it: "/css/site.css?v=1a2b3c4d5e".</summary>
    public static string Asset(string path) => $"{path}?v={Version}";

    private static string Compute()
    {
        string root = Directory.GetCurrentDirectory();
        string input = Path.Combine(root, "input");
        var files = new List<string>();
        void Add(string dir, string pattern)
        {
            if (Directory.Exists(dir)) files.AddRange(Directory.EnumerateFiles(dir, pattern, SearchOption.AllDirectories));
        }
        Add(Path.Combine(input, "css"), "*.css");
        Add(Path.Combine(input, "js"), "*.js");
        Add(Path.Combine(input, "_partials"), "*.cshtml");
        Add(SiteData.DataDirectory, "*.yml");
        foreach (string f in new[] { "_layout.cshtml", "_sw.js", "_favicon.svg", "offline.cshtml", Path.Combine("bn", "offline.cshtml") })
        {
            string path = Path.Combine(input, f);
            if (File.Exists(path)) files.Add(path);
        }

        using var hash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        foreach (string file in files.Select(Path.GetFullPath).Distinct().OrderBy(f => f, StringComparer.Ordinal))
        {
            hash.AppendData(Encoding.UTF8.GetBytes(Path.GetRelativePath(root, file).Replace('\\', '/')));
            hash.AppendData(File.ReadAllBytes(file));
        }
        return Convert.ToHexString(hash.GetHashAndReset())[..10].ToLowerInvariant();
    }

    /// <summary>
    /// The favicon as a square PNG. "Full bleed" fills the square with the paper colour and draws the
    /// favicon smaller in the middle, for icons the system crops (Android's maskable icons, iOS).
    /// </summary>
    public static byte[] Icon(string faviconSvg, int size, bool fullBleed, SKColor paper)
    {
        using var svg = new SKSvg();
        using var stream = new MemoryStream(Encoding.UTF8.GetBytes(faviconSvg));
        SKPicture picture = svg.Load(stream) ?? throw new InvalidOperationException("input/_favicon.svg could not be read as SVG.");

        var info = new SKImageInfo(size, size, SKColorType.Rgba8888, SKAlphaType.Premul);
        using var surface = SKSurface.Create(info);
        SKCanvas c = surface.Canvas;
        c.Clear(fullBleed ? paper : SKColors.Transparent);

        // Android keeps a maskable icon's middle 80% circle; 70% of the side stays well inside it.
        float box = size * (fullBleed ? 0.70f : 1f);
        SKRect bounds = picture.CullRect;
        float scale = Math.Min(box / bounds.Width, box / bounds.Height);
        c.Translate(size / 2f - bounds.MidX * scale, size / 2f - bounds.MidY * scale);
        c.Scale(scale);
        c.DrawPicture(picture);

        using SKImage image = surface.Snapshot();
        using SKData data = image.Encode(SKEncodedImageFormat.Png, 100);
        return data.ToArray();
    }
}
