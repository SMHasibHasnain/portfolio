using System.Collections.Concurrent;
using System.Diagnostics;
using System.Security.Cryptography;
using SkiaSharp;

namespace Site;

/// <summary>
/// A resource's cover, taken from the first page of its PDF, and its page count. Both come from
/// poppler's pdftoppm and pdfinfo (poppler-utils on Fedora and Debian, poppler on Homebrew).
/// Covers are WebP files in .img-cache/resource-covers/, named by a hash of the PDF's path,
/// size and time and the width, so a PDF is only drawn again when it changes. Without poppler the site still builds:
/// resources get the drawn notebook cover, and the build says once why.
/// </summary>
public static class ResourceCovers
{
    /// <summary>The widths drawn: the list's covers, and the larger one on a resource's own page.</summary>
    public static readonly int[] Widths = { 240, 480 };

    private static readonly ConcurrentDictionary<string, int?> PageCounts = new();
    private static readonly object Gate = new();
    private static bool? _available;

    private static string CacheDir => Path.Combine(Photos.PhotoLibrary.CacheRoot, "resource-covers");

    /// <summary>True when pdftoppm and pdfinfo can be run.</summary>
    public static bool Available
    {
        get
        {
            lock (Gate)
            {
                if (_available is null)
                {
                    _available = Run("pdfinfo", "-v", out _) && Run("pdftoppm", "-v", out _);
                    if (_available == false)
                    {
                        Console.WriteLine("[WARN] pdftoppm/pdfinfo not found: resources get drawn covers. Install poppler-utils to show each PDF's first page.");
                    }
                }
                return _available.Value;
            }
        }
    }

    /// <summary>The cover's URL at a width: "/resources/x.cover-240.webp", beside the PDF.</summary>
    public static string Url(string pdfLink, int width) =>
        pdfLink[..pdfLink.LastIndexOf('.')] + $".cover-{width}.webp";

    /// <summary>The cached cover file for a PDF on disk, drawn now if it isn't there yet.</summary>
    public static string? File(string pdf, int width)
    {
        if (!Available || !System.IO.File.Exists(pdf)) return null;
        Directory.CreateDirectory(CacheDir);
        string cached = Path.Combine(CacheDir, $"{Hash(pdf)}-{width}.webp");
        if (System.IO.File.Exists(cached)) return cached;

        lock (Gate)
        {
            if (System.IO.File.Exists(cached)) return cached;
            string prefix = Path.Combine(CacheDir, "tmp-" + Guid.NewGuid().ToString("N"));
            if (!Run("pdftoppm", $"-f 1 -l 1 -singlefile -png -scale-to-x {width} -scale-to-y -1 \"{pdf}\" \"{prefix}\"", out _))
            {
                return null;
            }
            string png = prefix + ".png";
            try
            {
                using SKBitmap bitmap = SKBitmap.Decode(png);
                using SKImage image = SKImage.FromBitmap(bitmap);
                using SKData data = image.Encode(SKEncodedImageFormat.Webp, Photos.PhotoLibrary.Quality);
                System.IO.File.WriteAllBytes(cached, data.ToArray());
            }
            finally
            {
                System.IO.File.Delete(png);
            }
            return cached;
        }
    }

    /// <summary>The pixel size of a drawn cover, for the img tag's width and height.</summary>
    public static (int Width, int Height)? SizeOf(string? file)
    {
        if (file is null) return null;
        using SKCodec? codec = SKCodec.Create(file);
        return codec is null ? null : (codec.Info.Width, codec.Info.Height);
    }

    /// <summary>How many pages a PDF has, or null when that can't be read.</summary>
    public static int? Pages(string pdf)
    {
        if (!Available || !System.IO.File.Exists(pdf)) return null;
        return PageCounts.GetOrAdd(Hash(pdf), _ =>
        {
            if (!Run("pdfinfo", $"\"{pdf}\"", out string output)) return null;
            string? line = output.Split('\n').FirstOrDefault(l => l.StartsWith("Pages:"));
            return line is not null && int.TryParse(line["Pages:".Length..].Trim(), out int n) ? n : null;
        });
    }

    // The file's size, time and path stand in for its content: hashing a large book on every
    // build would be slow, and any real change to the file moves one of them.
    private static string Hash(string file)
    {
        var info = new FileInfo(file);
        string key = $"{Path.GetFullPath(file)}|{info.Length}|{info.LastWriteTimeUtc.Ticks}";
        return Convert.ToHexString(SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(key)))[..16].ToLowerInvariant();
    }

    private static bool Run(string tool, string args, out string output)
    {
        output = "";
        try
        {
            using var process = Process.Start(new ProcessStartInfo(tool, args)
            {
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
            });
            if (process is null) return false;
            output = process.StandardOutput.ReadToEnd();
            process.StandardError.ReadToEnd();
            process.WaitForExit();
            return process.ExitCode == 0;
        }
        catch (System.ComponentModel.Win32Exception)
        {
            return false;
        }
    }
}
