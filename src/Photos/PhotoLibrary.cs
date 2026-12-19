using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.RegularExpressions;
using SkiaSharp;

namespace Site.Photos;

/// <summary>
/// One photo, ready to serve: a set of WebP widths of the same picture, its shape and its
/// average colour (painted behind it while it loads).
/// </summary>
public sealed record Photo(string Folder, string Name, int Width, int Height, string Color, IReadOnlyList<int> Widths)
{
    public double Aspect => (double)Width / Height;
    public int Largest => Widths[^1];

    public string Url(int width) => $"/photos/{Folder}/{Name}-{width}.webp";

    /// <summary>The variant closest to (and at least) the wanted width.</summary>
    public string UrlAtLeast(int width) => Url(Widths.FirstOrDefault(w => w >= width, Largest));

    public string SrcSet => string.Join(", ", Widths.Select(w => $"{Url(w)} {w}w"));

    public int HeightAt(int width) => (int)Math.Round(width / Aspect);
}

/// <summary>
/// Turns the originals in photos/ (outside input/, so they are never copied to the site)
/// into resized WebP files. Re-encoding drops all EXIF, so GPS coordinates and camera
/// details in the originals never reach the web. Results are cached in .img-cache/ by a
/// hash of the original's bytes, so a photo is only processed once.
/// </summary>
public static class PhotoLibrary
{
    /// <summary>Widths served in srcset. The longest edge is capped at <see cref="MaxEdge"/>.</summary>
    public static readonly int[] Steps = { 480, 960, 1600, 2400 };
    public const int MaxEdge = 2400;
    public const int Quality = 80;

    // Bump when the processing changes, so every cached photo is made again.
    private const string Version = "v1";

    public static readonly string[] Extensions = { ".jpg", ".jpeg", ".png", ".webp" };

    public static string Root => Path.Combine(Directory.GetCurrentDirectory(), "photos");
    public static string CacheRoot => Path.Combine(Directory.GetCurrentDirectory(), ".img-cache");

    private static readonly ConcurrentDictionary<string, Lazy<Photo>> Prepared = new();

    /// <summary>Every original under photos/, as (folder, file path).</summary>
    public static IEnumerable<(string Folder, string File)> Originals() =>
        !Directory.Exists(Root)
            ? Enumerable.Empty<(string, string)>()
            : Directory.EnumerateDirectories(Root)
                .SelectMany(dir => Directory.EnumerateFiles(dir)
                    .Where(f => Extensions.Contains(Path.GetExtension(f).ToLowerInvariant()))
                    .Select(f => (Path.GetFileName(dir), f)))
                .OrderBy(p => p.f, StringComparer.Ordinal);

    /// <summary>Finds photos/&lt;folder&gt;/&lt;file&gt; and prepares it. File may omit its extension.</summary>
    public static Photo Find(string folder, string file)
    {
        string dir = Path.Combine(Root, folder);
        string path = Path.Combine(dir, file);
        if (!File.Exists(path))
        {
            path = Extensions.Select(e => Path.Combine(dir, file + e)).FirstOrDefault(File.Exists)
                ?? throw new FileNotFoundException($"No photo \"{file}\" in photos/{folder}/");
        }

        return Prepare(folder, path);
    }

    /// <summary>
    /// The photo a served URL belongs to (/photos/&lt;folder&gt;/&lt;name&gt;-&lt;width&gt;.webp), or null.
    /// The name is the original's slug, so the original is found by slugging each file.
    /// </summary>
    public static Photo? FromUrl(string url)
    {
        var m = Regex.Match(url, @"^/photos/([^/]+)/(.+)-\d+\.webp$");
        if (!m.Success) return null;
        string folder = m.Groups[1].Value, name = m.Groups[2].Value;
        string dir = Path.Combine(Root, folder);
        if (!Directory.Exists(dir)) return null;
        string? path = Directory.EnumerateFiles(dir)
            .Where(f => Extensions.Contains(Path.GetExtension(f).ToLowerInvariant()))
            .OrderBy(f => f, StringComparer.Ordinal)
            .FirstOrDefault(f => Slug(f) == name);
        return path is null ? null : Prepare(folder, path);
    }

    public static Photo Prepare(string folder, string path)
    {
        var info = new FileInfo(path);
        string key = $"{path}|{info.Length}|{info.LastWriteTimeUtc.Ticks}";
        return Prepared.GetOrAdd(key, _ => new Lazy<Photo>(() => Build(folder, path))).Value;
    }

    /// <summary>The cached WebP for one width of a prepared photo.</summary>
    public static string CachedFile(Photo photo, int width) =>
        Path.Combine(CacheRoot, photo.Folder, $"{photo.Name}-{width}.webp");

    /// <summary>
    /// "IMG 2034 (1).JPG" → "img-2034-1". Names become URLs, and Google reads them, so
    /// "nafakhum-waterfall-monsoon.jpg" is worth the rename.
    /// </summary>
    public static string Slug(string fileName)
    {
        string s = Regex.Replace(Path.GetFileNameWithoutExtension(fileName).ToLowerInvariant(), "[^a-z0-9]+", "-").Trim('-');
        return s.Length == 0 ? "photo" : s;
    }

    /// <summary>Camera-style names that tell a search engine nothing.</summary>
    public static bool HasCameraName(string fileName) =>
        Regex.IsMatch(Path.GetFileNameWithoutExtension(fileName), @"^(img|dsc|dscn|pxl|photo|image|whatsapp|screenshot|p)?[\s_-]*\d", RegexOptions.IgnoreCase);

    private sealed record Meta(string Hash, int Width, int Height, string Color, int[] Widths);

    private static Photo Build(string folder, string path)
    {
        string name = Slug(path);
        string hash = Hash(path);
        string dir = Path.Combine(CacheRoot, folder);
        string metaFile = Path.Combine(dir, name + ".json");

        if (File.Exists(metaFile))
        {
            var cached = JsonSerializer.Deserialize<Meta>(File.ReadAllText(metaFile));
            if (cached is not null && cached.Hash == hash
                && cached.Widths.All(w => File.Exists(Path.Combine(dir, $"{name}-{w}.webp"))))
            {
                return new Photo(folder, name, cached.Width, cached.Height, cached.Color, cached.Widths);
            }
        }

        Directory.CreateDirectory(dir);
        using SKBitmap original = DecodeUpright(path);

        // Largest variant: the original's size, or smaller so its long edge fits MaxEdge.
        double scale = Math.Min(1.0, (double)MaxEdge / Math.Max(original.Width, original.Height));
        int maxWidth = (int)Math.Round(original.Width * scale);
        int[] widths = Steps.Where(w => w < maxWidth).Append(maxWidth).ToArray();

        // Largest first; each smaller one is scaled from the one before it, which keeps
        // every step under ~2.5x and the result sharp.
        string color = "#d8d0c2";
        SKBitmap source = original;
        foreach (int w in widths.Reverse())
        {
            int h = Math.Max(1, (int)Math.Round(w * (double)original.Height / original.Width));
            SKBitmap resized = w == source.Width && h == source.Height
                ? source
                : source.Resize(new SKImageInfo(w, h, SKColorType.Rgba8888, SKAlphaType.Premul), new SKSamplingOptions(SKCubicResampler.Mitchell));

            using (SKImage image = SKImage.FromBitmap(resized))
            using (SKData data = image.Encode(SKEncodedImageFormat.Webp, Quality))
            using (FileStream file = File.Create(Path.Combine(dir, $"{name}-{w}.webp")))
            {
                data.SaveTo(file);
            }

            if (w == widths[0])
            {
                color = AverageColor(resized);
            }

            if (source != original && source != resized)
            {
                source.Dispose();
            }
            source = resized;
        }
        if (source != original)
        {
            source.Dispose();
        }

        int height = (int)Math.Round(maxWidth * (double)original.Height / original.Width);
        File.WriteAllText(metaFile, JsonSerializer.Serialize(new Meta(hash, maxWidth, height, color, widths)));
        return new Photo(folder, name, maxWidth, height, color, widths);
    }

    private static string Hash(string path)
    {
        using var stream = File.OpenRead(path);
        string hex = Convert.ToHexString(SHA256.HashData(stream));
        return Version + "-" + Quality + "-" + MaxEdge + "-" + hex[..24];
    }

    /// <summary>Decodes a file and applies its EXIF orientation, so phone photos stand the right way up.</summary>
    private static SKBitmap DecodeUpright(string path)
    {
        using var codec = SKCodec.Create(path) ?? throw new InvalidDataException($"Can't read image {path}");
        var info = new SKImageInfo(codec.Info.Width, codec.Info.Height, SKColorType.Rgba8888, SKAlphaType.Premul);
        var bitmap = new SKBitmap(info);
        var result = codec.GetPixels(info, bitmap.GetPixels());
        if (result is not (SKCodecResult.Success or SKCodecResult.IncompleteInput))
        {
            bitmap.Dispose();
            throw new InvalidDataException($"Can't decode image {path}: {result}");
        }

        SKEncodedOrigin origin = codec.EncodedOrigin;
        if (origin == SKEncodedOrigin.TopLeft)
        {
            return bitmap;
        }

        float w = bitmap.Width, h = bitmap.Height;
        bool swap = origin is SKEncodedOrigin.LeftTop or SKEncodedOrigin.RightTop or SKEncodedOrigin.RightBottom or SKEncodedOrigin.LeftBottom;
        // Each matrix maps a source pixel (x, y) to where it belongs in the upright picture.
        SKMatrix m = origin switch
        {
            SKEncodedOrigin.TopRight => new SKMatrix(-1, 0, w, 0, 1, 0, 0, 0, 1),
            SKEncodedOrigin.BottomRight => new SKMatrix(-1, 0, w, 0, -1, h, 0, 0, 1),
            SKEncodedOrigin.BottomLeft => new SKMatrix(1, 0, 0, 0, -1, h, 0, 0, 1),
            SKEncodedOrigin.LeftTop => new SKMatrix(0, 1, 0, 1, 0, 0, 0, 0, 1),
            SKEncodedOrigin.RightTop => new SKMatrix(0, -1, h, 1, 0, 0, 0, 0, 1),
            SKEncodedOrigin.RightBottom => new SKMatrix(0, -1, h, -1, 0, w, 0, 0, 1),
            SKEncodedOrigin.LeftBottom => new SKMatrix(0, 1, 0, -1, 0, w, 0, 0, 1),
            _ => SKMatrix.Identity,
        };

        var upright = new SKBitmap(new SKImageInfo(swap ? bitmap.Height : bitmap.Width, swap ? bitmap.Width : bitmap.Height, SKColorType.Rgba8888, SKAlphaType.Premul));
        using (var canvas = new SKCanvas(upright))
        {
            canvas.SetMatrix(m);
            canvas.DrawBitmap(bitmap, 0, 0, SKSamplingOptions.Default, null);
        }
        bitmap.Dispose();
        return upright;
    }

    private static string AverageColor(SKBitmap bitmap)
    {
        long r = 0, g = 0, b = 0, n = 0;
        for (int y = 0; y < bitmap.Height; y += 4)
        {
            for (int x = 0; x < bitmap.Width; x += 4)
            {
                SKColor c = bitmap.GetPixel(x, y);
                r += c.Red; g += c.Green; b += c.Blue; n++;
            }
        }

        return n == 0 ? "#d8d0c2" : $"#{r / n:x2}{g / n:x2}{b / n:x2}";
    }
}

/// <summary>
/// A photo as it appears on a rendered page: its largest file, its alt text, and the place of
/// the moment it sits under, if any (see Moments.cs).
/// </summary>
public sealed record PagePhoto(string Url, string Alt, string? Place = null, string? Credit = null, string? Depicts = null);

public static partial class PagePhotos
{
    [GeneratedRegex(@"<a class=""ph-zoom"" href=""([^""]+)""([^>]*)><img [^>]*?alt=""([^""]*)""")]
    private static partial Regex Zoom();

    private static string? Attr(string attrs, string name)
    {
        var m = System.Text.RegularExpressions.Regex.Match(attrs, $@" {name}=""([^""]*)""");
        return m.Success ? System.Net.WebUtility.HtmlDecode(m.Groups[1].Value) : null;
    }

    /// <summary>Every photo-shortcode picture in some HTML, once each, in page order.</summary>
    public static IReadOnlyList<PagePhoto> In(string html)
    {
        var places = Moments.Places(html);
        return Zoom().Matches(html)
            .Select(m => new PagePhoto(
                m.Groups[1].Value,
                System.Net.WebUtility.HtmlDecode(m.Groups[3].Value),
                places.LastOrDefault(p => p.At < m.Index).Place,
                Attr(m.Groups[2].Value, "data-credit"),
                Attr(m.Groups[2].Value, "data-depicts")))
            .DistinctBy(p => p.Url)
            .ToList();
    }
}
