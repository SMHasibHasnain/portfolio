using SkiaSharp;

namespace Site;

/// <summary>
/// The profile photo (profile.yml "photo", under input/) in two sizes for the home page's srcset:
/// the file itself, and a copy <see cref="SmallWidth"/> px wide that the build writes next to it
/// (src/Pipelines/PhotoPipeline.cs). A screen at 1x takes the small one; sharper screens take the
/// full one, so the photo never looks soft.
/// </summary>
public static class ProfilePhoto
{
    /// <summary>The small copy's width: the polaroid shows the photo at most 290 px tall (see Sizes).</summary>
    public const int SmallWidth = 300;

    /// <summary>
    /// How wide the photo is drawn, for sizes="": the polaroid's photo box is 4:4.6 and the photo
    /// covers it, so a square photo is drawn at the box's height. Box widths come from site.css
    /// (.polaroid less its 14 px padding on each side, per breakpoint).
    /// </summary>
    public const string Sizes = "(max-width: 640px) min(232px, calc(80.5vw - 32px)), (max-width: 960px) 244px, 290px";

    private static string Source(string photo) =>
        Path.Combine(Directory.GetCurrentDirectory(), "input", photo.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));

    /// <summary>The photo's width in pixels, or 0 if it can't be read.</summary>
    public static int Width(string photo)
    {
        using SKCodec? codec = File.Exists(Source(photo)) ? SKCodec.Create(Source(photo)) : null;
        return codec?.Info.Width ?? 0;
    }

    /// <summary>Whether a small copy is worth making: only when the photo is wider than it.</summary>
    public static bool HasSmall(string photo) => Width(photo) > SmallWidth;

    /// <summary>"/assets/me.webp" → "/assets/me-300.webp".</summary>
    public static string SmallUrl(string photo) =>
        Path.ChangeExtension(photo, null) + $"-{SmallWidth}.webp";

    /// <summary>The small copy as WebP, scaled the way the photo library scales (Mitchell, quality 80).</summary>
    public static byte[] MakeSmall(string photo)
    {
        using SKBitmap original = SKBitmap.Decode(Source(photo));
        int h = Math.Max(1, (int)Math.Round(SmallWidth * (double)original.Height / original.Width));
        using SKBitmap resized = original.Resize(new SKImageInfo(SmallWidth, h, SKColorType.Rgba8888, SKAlphaType.Premul), new SKSamplingOptions(SKCubicResampler.Mitchell));
        using SKImage image = SKImage.FromBitmap(resized);
        using SKData data = image.Encode(SKEncodedImageFormat.Webp, Photos.PhotoLibrary.Quality);
        return data.ToArray();
    }
}
