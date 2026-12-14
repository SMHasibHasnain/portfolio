using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using SkiaSharp;
using SkiaSharp.HarfBuzz;
using HarfBuzzSharp;
using Svg.Skia;
using Buffer = HarfBuzzSharp.Buffer;

namespace Site.Og;

/// <summary>What goes on one social card.</summary>
public sealed record OgCard(
    string Title,
    string Description,
    string Lang,
    string Variant,      // a section key, "warm" (sections with warmCard), "project" or "page"
    string Label,        // "tech · Databases", "টেক · ডেটাবেস", "case study · Backend and APIs"
    string Accent,       // hex colour for the label and the sticker icon
    string Icon,         // a PostIcon value: "postgresql.svg" or "#d-coffee"
    string Meta,         // "29 November 2026 · 8 min read"
    string? Photo = null,     // a picture file: drawn as a taped polaroid instead of the sticker
    string? Caption = null,   // handwritten under the polaroid
    IReadOnlyList<string>? Pile = null) // two or three picture files: drawn as a pile of polaroids, the first on top
{
    /// <summary>Changes whenever anything drawn on the card changes; used as the cache key.</summary>
    public string Hash()
    {
        static string Stamp(string? file) => file is not null && File.Exists(file) ? $"{file}|{File.GetLastWriteTimeUtc(file).Ticks}" : "";
        string photo = Stamp(Photo);
        string pile = string.Join("|", (Pile ?? Array.Empty<string>()).Select(Stamp));
        string key = string.Join("\u001f", OgRenderer.Version, SiteData.Profile.Brand, Seo.Host, SiteData.Theme.SocialSignature(), Title, Description, Lang, Variant, Label, Accent, Icon, Meta, photo, Caption ?? "", pile);
        return Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(key)))[..16].ToLowerInvariant();
    }
}

/// <summary>
/// Draws 1200×630 PNG social cards in the notebook style, with SkiaSharp.
/// English text is set in Fraunces (a variable font, pinned to a heavier, softer instance);
/// Bangla goes through HarfBuzz so conjuncts like ক্ষ and ন্ত join the way they should.
/// </summary>
public sealed class OgRenderer : IDisposable
{
    public const string Version = "10";
    private const int W = 1200, H = 630;
    private const float Left = 150, StickerSize = 170;
    private const float BrandGap = 14; // space between the wordmark and the domain

    // Colours from data/theme.yml (light theme); the cards can't read CSS.
    private readonly SKColor _ink, _ink2, _ink3, _margin, _pass, _pen, _paper, _paperLife, _card;

    private readonly SKTypeface _title, _hand, _mono, _bn, _bnBold;
    private readonly SKShaper _bnShaper, _bnBoldShaper;
    private readonly string _iconsDir;
    private readonly Dictionary<string, string> _sprite;

    public OgRenderer(string fontsDir, string iconsDir, string spriteFile, ThemeData theme)
    {
        (_ink, _ink2, _ink3) = (theme.Color("ink"), theme.Color("ink-2"), theme.Color("ink-3"));
        (_margin, _pass, _pen) = (theme.Color("margin"), theme.Color("pass"), theme.Color("pen"));
        (_paper, _card) = (theme.Color("paper"), theme.Color("card"));
        _paperLife = ThemeData.Hex(theme.Social.PaperLife, "social.paperLife");

        SKTypeface Font(string role)
        {
            SocialFont f = theme.Social.Font(role);
            return Variable(Path.Combine(fontsDir, f.File), f.Axes.Select(a => (a.Key, a.Value)).ToArray());
        }
        _title = Font("title");
        _hand = Font("hand");
        _mono = Font("mono");
        _bn = Font("bangla");
        _bnBold = Font("banglaBold");
        _bnShaper = new SKShaper(_bn);
        _bnBoldShaper = new SKShaper(_bnBold);
        _iconsDir = iconsDir;
        _sprite = ReadSprite(spriteFile);
    }

    public byte[] Render(OgCard card)
    {
        var info = new SKImageInfo(W, H);
        using var surface = SKSurface.Create(info);
        SKCanvas c = surface.Canvas;
        SKColor accent = SKColor.Parse(card.Accent);
        bool bn = card.Lang == "bn" || HasBengali(card.Title);

        DrawPaper(c, card.Variant);

        // The right-hand side holds a sticker with an icon, a polaroid of a photo, or a pile of
        // two or three polaroids; the text column stops short of whichever it is.
        var pileBitmaps = (card.Pile ?? Array.Empty<string>()).Where(File.Exists).Take(3)
            .Select(f => SKBitmap.Decode(f)).Where(b => b is not null).ToList();
        try
        {
        var pile = pileBitmaps.Count >= 2 ? LayPile(pileBitmaps, card.Title) : null;
        using SKBitmap? photo = pile is null && card.Photo is not null && File.Exists(card.Photo) ? SKBitmap.Decode(card.Photo) : null;
        Polaroid? polaroid = pile is not null ? pile[0].P : photo is null ? null : Polaroid.For(photo);
        float textRight = pile is not null ? Math.Max(560, pile.Min(x => x.P.X) - 44)
            : polaroid?.X - 56 ?? W - StickerSize - 120;

        // Label, in handwriting (Caveat has no Bangla, so Bangla labels use Hind Siliguri).
        float y = 128;
        if (bn)
        {
            using var f = new SKFont(_bnBold, 30);
            using var p = Fill(accent);
            DrawBangla(c, _bnBoldShaper, card.Label, Left, y, f, p);
        }
        else
        {
            using var f = new SKFont(_hand, 42);
            using var p = Fill(accent);
            c.DrawText(card.Label, Left, y, SKTextAlign.Left, f, p);
        }

        // Title: the biggest size at which it fits in three lines.
        float maxWidth = textRight - Left;
        var (lines, size, lineHeight) = FitTitle(card.Title, bn, maxWidth);
        y += 34;
        using (var titlePaint = Fill(_ink))
        {
            foreach (string line in lines)
            {
                y += lineHeight;
                if (bn)
                {
                    using var f = new SKFont(_bnBold, size);
                    DrawBangla(c, _bnBoldShaper, line, Left, y, f, titlePaint);
                }
                else
                {
                    using var f = new SKFont(_title, size) { Subpixel = true };
                    c.DrawText(line, Left, y, SKTextAlign.Left, f, titlePaint);
                }
            }
        }

        // A line or two of description, if the title left room for it.
        if (lines.Count <= 2 && !string.IsNullOrWhiteSpace(card.Description))
        {
            using var f = new SKFont(_bn, 28);
            using var p = Fill(_ink2);
            float descWidth = polaroid is null ? W - Left - 130 : maxWidth;
            var all = Wrap(card.Description, s => Measure(s, f, true), descWidth).ToList();
            var desc = all.Take(2).ToList();
            if (all.Count > 2)
            {
                // cut mid-sentence: drop the last word if the ellipsis would not fit, then mark the cut
                string last = desc[1];
                if (Measure(last + "…", f, true) > descWidth && last.LastIndexOf(' ') is > 0 and var sp) last = last[..sp];
                desc[1] = last.TrimEnd('.', ',', ':', ';', ' ') + "…";
            }

            y += 22;
            foreach (string line in desc)
            {
                y += 42;
                DrawBangla(c, _bnShaper, line, Left, y, f, p);
            }
        }

        if (pile is not null)
        {
            // The bottom of the pile first; the first photo goes on top, taped and captioned.
            for (int i = pile.Count - 1; i >= 0; i--)
            {
                DrawPolaroid(c, pileBitmaps[i], pile[i].P, i == 0 ? card.Caption : null, card.Variant, pile[i].Angle, tape: i == 0);
            }
        }
        else if (photo is not null && polaroid is not null)
        {
            DrawPolaroid(c, photo, polaroid, card.Caption, card.Variant);
        }
        else
        {
            DrawSticker(c, card.Icon, accent, card.Variant);
        }
        DrawFooter(c, card.Meta, bn);

        using SKImage image = surface.Snapshot();
        using SKData data = image.Encode(SKEncodedImageFormat.Png, 90);
        return data.ToArray();
        }
        finally
        {
            foreach (SKBitmap b in pileBitmaps) b.Dispose();
        }
    }

    /// <summary>
    /// Where each print of a pile lands: the top one nearly straight, the ones under it tilted
    /// further and pushed out to either side. Seeded by the title, so each post's pile falls
    /// its own way, and the same way every build (the card is cached).
    /// </summary>
    private static List<(Polaroid P, float Angle)> LayPile(List<SKBitmap> photos, string seed)
    {
        const float scale = 0.84f, cx = 900, cy = 292;
        var rnd = new Site.Photos.Seeded(seed);
        var laid = new List<(Polaroid, float)>();
        for (int i = 0; i < photos.Count; i++)
        {
            Polaroid one = Polaroid.For(photos[i]);
            float imageW = one.ImageW * scale, imageH = one.ImageH * scale, width = imageW + Polaroid.Pad * 2;
            float angle, dx, dy;
            if (i == 0)
            {
                (angle, dx, dy) = ((float)rnd.Between(-2.5, 2.5), (float)rnd.Between(-6, 6), (float)rnd.Between(-4, 4));
            }
            else
            {
                float side = (i % 2 == 1 ? -1 : 1) * (rnd.Next() < 0.5 ? -1 : 1);
                (angle, dx, dy) = (side * (float)rnd.Between(4, 7), side * (float)rnd.Between(16, 28), (float)rnd.Between(-10, 8));
            }
            float height = Polaroid.Pad + imageH + Polaroid.Bottom;
            float x = Math.Min(cx + dx - width / 2, W - width - 40);
            float y = Math.Clamp(cy + dy - height / 2, 40, H - 118 - height);
            laid.Add((new Polaroid(x, y, width, imageW, imageH), angle));
        }
        return laid;
    }

    // ---------- pieces ----------

    private void DrawPaper(SKCanvas c, string variant)
    {
        SKColor paper = variant == Site.Pipelines.Og.WarmVariant ? _paperLife : _paper;
        c.Clear(paper);

        // dot grid
        using var dot = Fill(_ink.WithAlpha(26));
        for (float dx = 12; dx < W; dx += 24)
            for (float dy = 12; dy < H; dy += 24)
                c.DrawCircle(dx, dy, 1.4f, dot);

        // the double red margin line
        using var line = Stroke(_margin.WithAlpha(170), 2f);
        c.DrawLine(98, 0, 98, H, line);
        c.DrawLine(105, 0, 105, H, line);
    }

    private void DrawSticker(SKCanvas c, string icon, SKColor accent, string variant)
    {
        float x = W - StickerSize - 92, y = 82;
        c.Save();
        c.RotateDegrees(5, x + StickerSize / 2, y + StickerSize / 2);

        using (var shadow = Fill(new SKColor(0, 0, 0, 34)))
        {
            shadow.MaskFilter = SKMaskFilter.CreateBlur(SKBlurStyle.Normal, 14);
            c.DrawRoundRect(x + 4, y + 12, StickerSize, StickerSize, 22, 22, shadow);
        }
        using (var card = Fill(_card))
            c.DrawRoundRect(x, y, StickerSize, StickerSize, 22, 22, card);
        using (var edge = Stroke(_ink.WithAlpha(40), 1.5f))
            c.DrawRoundRect(x, y, StickerSize, StickerSize, 22, 22, edge);

        // washi tape across the top corner
        using (var tape = Fill(variant == Site.Pipelines.Og.WarmVariant ? _margin.WithAlpha(70) : _pen.WithAlpha(50)))
        {
            c.Save();
            c.RotateDegrees(-28, x + 20, y + 4);
            c.DrawRect(x - 30, y - 10, 104, 30, tape);
            c.Restore();
        }

        float pad = 38;
        DrawIcon(c, icon, accent, new SKRect(x + pad, y + pad, x + StickerSize - pad, y + StickerSize - pad));
        c.Restore();
    }

    /// <summary>Where the polaroid sits: a square print for a portrait, a wider one for a landscape.</summary>
    private sealed record Polaroid(float X, float Y, float Width, float ImageW, float ImageH)
    {
        public const float Pad = 16, Bottom = 66;
        public float Height => Pad + ImageH + Bottom;

        public static Polaroid For(SKBitmap photo)
        {
            bool wide = photo.Width > photo.Height * 1.1;
            float imageW = wide ? 380 : 272, imageH = wide ? 285 : 272;
            float width = imageW + Pad * 2;
            return new Polaroid(W - width - (wide ? 76 : 96), wide ? 76 : 66, width, imageW, imageH);
        }
    }

    private void DrawPolaroid(SKCanvas c, SKBitmap photo, Polaroid p, string? caption, string variant, float angle = 3.5f, bool tape = true)
    {
        c.Save();
        c.RotateDegrees(angle, p.X + p.Width / 2, p.Y + p.Height / 2);

        using (var shadow = Fill(new SKColor(0, 0, 0, 40)))
        {
            shadow.MaskFilter = SKMaskFilter.CreateBlur(SKBlurStyle.Normal, 16);
            c.DrawRect(p.X + 6, p.Y + 14, p.Width, p.Height, shadow);
        }
        using (var paper = Fill(_card))
            c.DrawRect(p.X, p.Y, p.Width, p.Height, paper);
        using (var edge = Stroke(_ink.WithAlpha(34), 1.2f))
            c.DrawRect(p.X, p.Y, p.Width, p.Height, edge);

        // The photo, cropped from its centre (a little above, where faces usually are).
        var box = SKRect.Create(p.X + Polaroid.Pad, p.Y + Polaroid.Pad, p.ImageW, p.ImageH);
        float scale = Math.Max(box.Width / photo.Width, box.Height / photo.Height);
        float cw = box.Width / scale, ch = box.Height / scale;
        var crop = SKRect.Create((photo.Width - cw) / 2, (photo.Height - ch) * 0.4f, cw, ch);
        using (SKImage img = SKImage.FromBitmap(photo))
            c.DrawImage(img, crop, box, new SKSamplingOptions(SKCubicResampler.Mitchell));
        using (var inner = Stroke(_ink.WithAlpha(30), 1f))
            c.DrawRect(box, inner);

        if (!string.IsNullOrWhiteSpace(caption))
        {
            float cy = box.Bottom + 46;
            using var ink = Fill(_ink2);
            if (HasBengali(caption))
            {
                using var f = new SKFont(_bn, 28);
                DrawBangla(c, _bnShaper, caption, box.MidX - Measure(caption, f, true) / 2, cy - 2, f, ink);
            }
            else
            {
                using var f = new SKFont(_hand, 36);
                c.DrawText(caption, box.MidX, cy, SKTextAlign.Center, f, ink);
            }
        }

        // two pieces of washi tape holding it to the page
        if (tape)
        using (var tapePaint = Fill(variant == Site.Pipelines.Og.WarmVariant ? _margin.WithAlpha(70) : _pen.WithAlpha(50)))
        {
            c.Save();
            c.RotateDegrees(-32, p.X + 8, p.Y + 6);
            c.DrawRect(p.X - 44, p.Y - 8, 108, 30, tapePaint);
            c.Restore();
            c.Save();
            c.RotateDegrees(30, p.X + p.Width - 8, p.Y + 6);
            c.DrawRect(p.X + p.Width - 64, p.Y - 8, 108, 30, tapePaint);
            c.Restore();
        }

        c.Restore();
    }

    private void DrawFooter(SKCanvas c, string meta, bool bn)
    {
        float y = H - 62;

        // the site mark: a page with a margin line and a green check
        using (var bg = Fill(_card))
            c.DrawRoundRect(Left, y - 30, 40, 40, 9, 9, bg);
        using (var edge = Stroke(_ink, 2.2f))
            c.DrawRoundRect(Left, y - 30, 40, 40, 9, 9, edge);
        using (var m = Stroke(_margin, 2.2f))
            c.DrawLine(Left + 11, y - 26, Left + 11, y + 6, m);
        using (var check = Stroke(_pass, 4f))
        {
            check.StrokeCap = SKStrokeCap.Round;
            check.StrokeJoin = SKStrokeJoin.Round;
            using var builder = new SKPathBuilder();
            builder.MoveTo(Left + 17, y - 9);
            builder.LineTo(Left + 22, y - 4);
            builder.LineTo(Left + 32, y - 17);
            using SKPath path = builder.Detach();
            c.DrawPath(path, check);
        }

        // the wordmark, then the domain right after it
        float domainX;
        using (var f = new SKFont(_title, 30))
        using (var p = Fill(_ink))
        {
            string brand = SiteData.Profile.Brand;
            c.DrawText(brand, Left + 56, y, SKTextAlign.Left, f, p);
            domainX = Left + 56 + f.MeasureText(brand) + BrandGap;
        }
        using (var f = new SKFont(_mono, 21))
        using (var p = Fill(_ink3))
            c.DrawText(Seo.Host, domainX, y - 1, SKTextAlign.Left, f, p);

        if (!string.IsNullOrEmpty(meta))
        {
            using var p = Fill(_ink3);
            if (bn)
            {
                using var f = new SKFont(_bn, 24);
                float w = Measure(meta, f, true);
                DrawBangla(c, _bnShaper, meta, W - 92 - w, y, f, p);
            }
            else
            {
                using var f = new SKFont(_mono, 21);
                c.DrawText(meta, W - 92, y - 1, SKTextAlign.Right, f, p);
            }
        }
    }

    private void DrawIcon(SKCanvas c, string icon, SKColor accent, SKRect box)
    {
        string? svgText = null;
        if (icon.StartsWith('#'))
        {
            if (_sprite.TryGetValue(icon[1..], out string? inner))
            {
                string color = "#" + accent.Red.ToString("x2") + accent.Green.ToString("x2") + accent.Blue.ToString("x2");
                svgText = icon.StartsWith("#b-")
                    ? $"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"{color}\">{inner}</svg>"
                    : $"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"{color}\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\">{inner}</svg>";
            }
        }
        else
        {
            string file = Path.Combine(_iconsDir, icon);
            if (File.Exists(file)) svgText = File.ReadAllText(file);
        }

        if (svgText is null) return;

        using var svg = new SKSvg();
        using var stream = new MemoryStream(Encoding.UTF8.GetBytes(svgText));
        SKPicture? picture = svg.Load(stream);
        if (picture is null) return;

        SKRect bounds = picture.CullRect;
        float scale = Math.Min(box.Width / bounds.Width, box.Height / bounds.Height);
        c.Save();
        c.Translate(box.MidX - bounds.MidX * scale, box.MidY - bounds.MidY * scale);
        c.Scale(scale);
        c.DrawPicture(picture);
        c.Restore();
    }

    // ---------- text ----------

    private (List<string> Lines, float Size, float LineHeight) FitTitle(string title, bool bn, float maxWidth)
    {
        float[] sizes = bn ? new float[] { 60, 54, 48, 42, 38 } : new float[] { 74, 66, 58, 52, 46, 42 };
        foreach (float size in sizes)
        {
            using var f = new SKFont(bn ? _bnBold : _title, size);
            var lines = Wrap(title, s => Measure(s, f, bn), maxWidth).ToList();
            if (lines.Count <= 3)
            {
                return (lines, size, size * (bn ? 1.42f : 1.1f));
            }
        }

        float last = sizes[^1];
        using var small = new SKFont(bn ? _bnBold : _title, last);
        var clipped = Wrap(title, s => Measure(s, small, bn), maxWidth).Take(3).ToList();
        clipped[^1] = clipped[^1].TrimEnd() + "…";
        return (clipped, last, last * (bn ? 1.42f : 1.1f));
    }

    private float Measure(string text, SKFont font, bool shaped)
    {
        if (!shaped) return font.MeasureText(text);
        SKShaper shaper = font.Typeface == _bnBold ? _bnBoldShaper : _bnShaper;
        return Shape(shaper, text, font).Width;
    }

    // HarfBuzz guesses a line's script from its first letter, so "Mock দিয়ে..." would be
    // shaped as Latin and its Bangla vowel signs land in the wrong place. Say it outright.
    private static SKShaper.Result Shape(SKShaper shaper, string text, SKFont font)
    {
        using var buffer = new Buffer();
        buffer.AddUtf16(text);
        buffer.Direction = Direction.LeftToRight;
        buffer.Script = HasBengali(text) ? Script.Bengali : Script.Latin;
        buffer.Language = new Language(HasBengali(text) ? "bn" : "en");
        return shaper.Shape(buffer, font);
    }

    private static void DrawBangla(SKCanvas c, SKShaper shaper, string text, float x, float y, SKFont font, SKPaint paint)
    {
        SKShaper.Result shaped = Shape(shaper, text, font);
        if (shaped.Codepoints.Length == 0) return;

        using var builder = new SKTextBlobBuilder();
        var run = builder.AllocatePositionedRun(font, shaped.Codepoints.Length);
        var glyphs = run.Glyphs;
        var positions = run.Positions;
        for (int i = 0; i < shaped.Codepoints.Length; i++)
        {
            glyphs[i] = (ushort)shaped.Codepoints[i];
            positions[i] = shaped.Points[i];
        }

        using SKTextBlob? blob = builder.Build();
        if (blob != null) c.DrawText(blob, x, y, paint);
    }

    private static IEnumerable<string> Wrap(string text, Func<string, float> measure, float maxWidth)
    {
        var line = new StringBuilder();
        foreach (string word in text.Split(' ', StringSplitOptions.RemoveEmptyEntries))
        {
            string candidate = line.Length == 0 ? word : line + " " + word;
            if (line.Length > 0 && measure(candidate) > maxWidth)
            {
                yield return line.ToString();
                line.Clear().Append(word);
            }
            else
            {
                line.Clear().Append(candidate);
            }
        }

        if (line.Length > 0) yield return line.ToString();
    }

    private static bool HasBengali(string s) => s.Any(ch => ch is >= 'ঀ' and <= '৿');

    // ---------- helpers ----------

    private static SKTypeface Variable(string file, params (string Axis, float Value)[] axes)
    {
        SKTypeface baseFace = SKTypeface.FromFile(file)
            ?? throw new FileNotFoundException($"Social card font {file} is missing or unreadable (social.fonts in data/theme.yml).");
        if (axes.Length == 0)
        {
            return baseFace;
        }
        if (axes.FirstOrDefault(a => a.Axis.Length != 4) is { Axis: not null } bad)
        {
            throw new InvalidOperationException($"Font axis \"{bad.Axis}\" in data/theme.yml must be a four-letter tag such as wght.");
        }
        var coords = axes.Select(a => new SKFontVariationPositionCoordinate
        {
            Axis = (uint)(a.Axis[0] << 24 | a.Axis[1] << 16 | a.Axis[2] << 8 | a.Axis[3]),
            Value = a.Value,
        }).ToArray();
        return baseFace.Clone(coords) ?? baseFace;
    }

    private static Dictionary<string, string> ReadSprite(string file) =>
        Regex.Matches(File.ReadAllText(file), "<symbol id=\"([^\"]+)\"[^>]*>(.*?)</symbol>", RegexOptions.Singleline)
            .ToDictionary(m => m.Groups[1].Value, m => m.Groups[2].Value);

    private static SKPaint Fill(SKColor color) => new() { Color = color, IsAntialias = true, Style = SKPaintStyle.Fill };

    private static SKPaint Stroke(SKColor color, float width) => new() { Color = color, IsAntialias = true, Style = SKPaintStyle.Stroke, StrokeWidth = width };

    public void Dispose()
    {
        _bnShaper.Dispose();
        _bnBoldShaper.Dispose();
        _title.Dispose();
        _hand.Dispose();
        _mono.Dispose();
        _bn.Dispose();
        _bnBold.Dispose();
    }
}
