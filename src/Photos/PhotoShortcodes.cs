using System.Collections.Concurrent;
using System.Globalization;
using System.Text;
using Markdig;
using Statiq.Common;

namespace Site.Photos;

/// <summary>
/// Photo shortcodes for picture stories. They run before Markdown (the &lt;?! ... ?&gt; form)
/// and write HTML with no blank lines, so Markdown passes it through untouched. Every
/// picture links to its largest size, so a reader without JavaScript still gets the full
/// photo. Files come from photos/&lt;folder&gt;/: the post's "Photos:" front matter, or else
/// the post's file name (a translation sets "Photos:" to share the original's pictures).
/// Usage is in README.md, under "Photo stories".
/// </summary>
public static class PhotoHtml
{
    public const string PhotosKey = "Photos";
    public const string FrameKey = "PhotoFrame";
    public const string CoverKey = "CoverPhoto";
    public const string CoverAltKey = "CoverAlt";

    // The first picture in a post is probably the largest thing on screen (LCP): it loads
    // at once. Every other one waits until it is scrolled near. A post with a cover photo
    // has already used that slot.
    private static readonly ConcurrentDictionary<string, int> Seen = new();

    private static readonly MarkdownPipeline Markdown = new MarkdownPipelineBuilder().UseAdvancedExtensions().Build();

    public static string Folder(IDocument doc) =>
        doc.GetString(PhotosKey) ?? doc.Source.FileNameWithoutExtension.ToString();

    public static Photo Find(IDocument doc, string file) => PhotoLibrary.Find(Folder(doc), file.Trim());

    public static Photo? Cover(IDocument doc) =>
        doc.GetString(CoverKey) is { Length: > 0 } file ? Find(doc, file) : null;

    public static bool IsFirst(IDocument doc) =>
        !doc.ContainsKey(CoverKey) && Seen.AddOrUpdate(doc.Source.FullPath + "|" + doc.Id, 1, (_, n) => n + 1) == 1;

    /// <summary>The frame asked for, checked against what this layout can hold.</summary>
    public static string Frame(IMetadata args, IDocument doc, string layout, string fallback, string[] allowed)
    {
        string asked = (args.GetString("Frame") ?? fallback).Trim().ToLowerInvariant();
        string frame = Frames.Resolve(asked);
        if (allowed.Contains(frame))
        {
            return frame;
        }

        var moods = Frames.Moods.Where(m => allowed.Contains(m.Value)).Select(m => m.Key);
        throw new InvalidOperationException($"{doc.Source}: {layout} can't use frame=\"{asked}\". Frames: {string.Join(", ", allowed)}. Moods: {string.Join(", ", moods)}");
    }

    public static string Img(Photo p, string alt, string sizes, bool first, int shownWidth = 960)
    {
        int shown = p.Widths.FirstOrDefault(w => w >= shownWidth, p.Largest);
        return $"<img src=\"{p.Url(shown)}\" srcset=\"{p.SrcSet}\" sizes=\"{sizes}\" width=\"{shown}\" height=\"{p.HeightAt(shown)}\" alt=\"{Attr(alt)}\""
            + (first ? " fetchpriority=\"high\"" : " loading=\"lazy\"")
            + " decoding=\"async\">";
    }

    public static string Zoom(Photo p, string alt, string sizes, bool first, string? credit = null, string? depicts = null) =>
        $"<a class=\"ph-zoom\" href=\"{p.Url(p.Largest)}\" data-w=\"{p.Width}\" data-h=\"{p.Height}\""
        + (string.IsNullOrWhiteSpace(credit) ? "" : $" data-credit=\"{Attr(credit.Trim())}\"")
        + (string.IsNullOrWhiteSpace(depicts) ? "" : $" data-depicts=\"{Attr(depicts.Trim().ToLowerInvariant())}\"")
        + $">{Img(p, alt, sizes, first)}</a>";

    /// <summary>One picture in a row: the picture and, for frames with room to write, a short note.</summary>
    public static string Item(Photo p, string alt, string? note, string sizes, bool first, string extra = "", string? credit = null, string? depicts = null) =>
        $"<div class=\"ph-item\" style=\"{Style(p)}{extra}\">{Zoom(p, alt, sizes, first, credit, depicts)}"
        + (string.IsNullOrWhiteSpace(note) ? "" : $"<span class=\"ph-note\">{Text(note)}</span>")
        + "</div>";

    /// <summary>The caption, and where and when, which some frames print in their own way (a postmark, a dateline).</summary>
    public static string Caption(string? caption, string? place = null, string? date = null, string? credit = null, string lang = "en")
    {
        string where = string.Join(" · ", new[] { place, date }.Where(s => !string.IsNullOrWhiteSpace(s)).Select(s => Text(s!)));
        if (string.IsNullOrWhiteSpace(caption) && where.Length == 0 && string.IsNullOrWhiteSpace(credit))
        {
            return "";
        }

        return "<figcaption>"
            + (string.IsNullOrWhiteSpace(caption) ? "" : $"<span class=\"ph-cap\">{Text(caption)}</span>")
            + (where.Length == 0 ? "" : $"<span class=\"ph-where\">{where}</span>")
            + Credit(credit, lang)
            + "</figcaption>";
    }

    /// <summary>Who took the photo, under the caption: credit="Munjurul Islam" prints
    /// "Photo: Munjurul Islam" (ছবি: … in Bangla). The image schema reads the same name.</summary>
    public static string Credit(string? credit, string lang = "en") =>
        string.IsNullOrWhiteSpace(credit)
            ? ""
            : $"<span class=\"ph-credit\">{Text(Lang.T("photo.credit", lang))}: {Text(credit)}</span>";

    public static string Style(Photo p) =>
        $"--ar:{p.Aspect.ToString("0.####", CultureInfo.InvariantCulture)};--ph:{p.Color}";

    /// <summary>
    /// The part of the photo that must survive a crop: focus="30% 20%" (across, then
    /// down). Written as --focus; site.css uses it as object-position wherever a layout
    /// or frame crops the photo (mosaic, booth, collage, window, magazine). The file
    /// itself is untouched. Nothing asked for, nothing written.
    /// </summary>
    public static string FocusStyle(string? raw, IDocument doc, string where)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return "";
        }
        string[] parts = raw.Trim().Split(new[] { ' ', '%' }, StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length != 2
            || !int.TryParse(parts[0], out int x) || !int.TryParse(parts[1], out int y)
            || x is < 0 or > 100 || y is < 0 or > 100)
        {
            throw new InvalidOperationException($"{doc.Source}: {where} can't use focus=\"{raw.Trim()}\". Write it as two percentages, across then down, like focus=\"30% 20%\".");
        }
        return $";--focus:{x}% {y}%";
    }

    /// <summary>A layout of several photos: focus= on the tag would be silently lost, so say where it goes.</summary>
    internal static void NoTagFocus(IMetadata a, IDocument doc, string layout)
    {
        if (a.GetString("Focus") is not null)
        {
            throw new InvalidOperationException($"{doc.Source}: {layout} holds several photos, so each line carries its own focus: \"file | alt | note | focus 30% 20%\". focus= on the tag is for photo, wide and moment.");
        }
    }

    /// <summary>depicts= only ever means the author is in the photo; anything
    /// else is a mistake worth naming instead of silently dropping.</summary>
    internal static void CheckDepicts(IMetadata a, IDocument doc, string layout)
    {
        string? depicts = a.GetString("Depicts")?.Trim();
        if (!string.IsNullOrEmpty(depicts) && !string.Equals(depicts, "hasib", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException($"{doc.Source}: {layout} can't use depicts=\"{depicts}\". Only depicts=\"hasib\" works (the author is in the photo).");
        }
    }

    /// <summary>A ragged edge along the top and bottom, the same every build for the same photo.</summary>
    public static string TornEdge(string seed, double depth = 7)
    {
        uint h = 2166136261;
        foreach (char c in seed)
        {
            h = (h ^ c) * 16777619;
        }
        double Next() { h = h * 1664525 + 1013904223; return (h >> 8) / 16777216.0; }

        const int n = 28;
        var top = Enumerable.Range(0, n + 1).Select(i => $"{i * 100.0 / n:0.##}% {Next() * depth:0.#}px");
        var bottom = Enumerable.Range(0, n + 1).Reverse().Select(i => $"{i * 100.0 / n:0.##}% calc(100% - {Next() * depth:0.#}px)");
        return "clip-path:polygon(" + string.Join(",", top.Concat(bottom)) + ")";
    }

    public static string RequireAlt(string? alt, string file, IDocument doc) =>
        !string.IsNullOrWhiteSpace(alt)
            ? alt.Trim()
            : throw new InvalidOperationException($"{doc.Source}: photo \"{file}\" needs alt text. Describe what is in the picture; it's what screen readers say and what Google Images reads.");

    /// <summary>
    /// "file | alt | note | focus 30% 20%" lines from a block; the note and the focus
    /// are optional. A fourth field that isn't a focus is a mistake worth naming,
    /// because a note with a | in it would otherwise vanish into it. A story's head
    /// line puts the focus third, where a note would go: "@ file | alt | focus 30% 20%".
    /// </summary>
    public static IEnumerable<(string File, string Alt, string? Note, string? Focus)> Lines(string content, IDocument doc) =>
        (content ?? "").Split('\n')
            .Select(l => l.Trim())
            .Where(l => l.Length > 0)
            .Select(l =>
            {
                string[] parts = l.Split('|', 4);
                string file = parts[0].Trim();
                string? note = parts.Length > 2 ? parts[2].Trim() : null;
                string? field = parts.Length > 3 ? parts[3].Trim() : null;
                string? focus = null;
                if (IsFocusField(note))
                {
                    focus = note![6..].Trim();
                    note = null;
                }
                if (!string.IsNullOrEmpty(field))
                {
                    if (!IsFocusField(field))
                    {
                        throw new InvalidOperationException($"{doc.Source}: the line for \"{file}\" has a fourth field, \"{field}\". The fourth field is the focus, like \"| focus 30% 20%\"; a note goes third and can't hold a |.");
                    }
                    focus = field[6..].Trim();
                }
                return (file, RequireAlt(parts.Length > 1 ? parts[1] : null, file, doc), note, focus);
            });

    // "focus 30% 20%", not a handwritten note that happens to start with the word focus.
    private static bool IsFocusField(string? field)
    {
        if (field is null || !field.StartsWith("focus ", StringComparison.OrdinalIgnoreCase))
        {
            return false;
        }
        string[] parts = field[6..].Split(new[] { ' ', '%' }, StringSplitOptions.RemoveEmptyEntries);
        return parts.Length == 2 && parts.All(p => int.TryParse(p, out _));
    }

    public static string MarkdownToHtml(string markdown) =>
        Markdig.Markdown.ToHtml(markdown, Markdown).Replace("\r", "").Replace("\n", " ").Trim();

    public static string Attr(string s) => Text(s).Replace("\"", "&quot;");

    public static string Text(string s) => s.Trim().Replace("&", "&amp;").Replace("<", "&lt;").Replace(">", "&gt;");

    internal static IMetadata Args(KeyValuePair<string, string>[] args, params string[] positional) =>
        args.ToDictionary(positional.Concat(new[] { "Frame", "Caption", "Place", "Date", "Label", "Size", "Side", "Focus", "Credit", "Depicts" }).Distinct().ToArray());

    public const string SizeKey = "PhotoSize";

    /// <summary>
    /// How much room a photo takes: the height of its box (site.css, "size"). s ≈ 260px,
    /// m ≈ 420px (the default), l = up to most of the screen. A photo set beside the text is
    /// small unless it says otherwise. The post's PhotoSize: changes the default.
    /// </summary>
    internal static string Size(IMetadata a, IDocument doc, string layout, string fallback)
    {
        string asked = (a.GetString("Size") ?? doc.GetString(SizeKey) ?? fallback).Trim().ToLowerInvariant();
        return asked switch
        {
            "s" or "small" => "s",
            "m" or "medium" => "m",
            "l" or "large" => "l",
            _ => throw new InvalidOperationException($"{doc.Source}: {layout} can't use size=\"{asked}\". Use s, m or l (small, medium, large)."),
        };
    }

    // What the browser should download for each size (the column is 660px wide).
    private static string Sizes(string size) => size switch
    {
        "s" => "(min-width: 760px) 300px, 60vw",
        "m" => "(min-width: 760px) 560px, calc(100vw - 52px)",
        _ => "(min-width: 760px) 660px, calc(100vw - 52px)",
    };

    /// <summary>photo and wide: one picture, its caption, and its frame.</summary>
    internal static string Single(string layout, KeyValuePair<string, string>[] args, IDocument doc, string fallbackFrame, string sizes, string[] frames)
    {
        IMetadata a = Args(args, "Src", "Alt", "Caption");
        CheckDepicts(a, doc, layout);
        string file = a.GetString("Src") ?? throw new InvalidOperationException($"{doc.Source}: {layout} needs a file name");
        Photo p = Find(doc, file);
        string alt = RequireAlt(a.GetString("Alt"), file, doc);
        string frame = Frame(a, doc, layout, fallbackFrame, frames);

        // Size and side apply to a photo in the column; a wide photo is always wide.
        string classes = "";
        if (layout == "photo")
        {
            string? side = a.GetString("Side")?.Trim().ToLowerInvariant();
            if (side is not (null or "left" or "right"))
            {
                throw new InvalidOperationException($"{doc.Source}: photo can't use side=\"{side}\". Use left or right.");
            }
            if (side is not null && Frames.TooWideForSide.Contains(frame))
            {
                throw new InvalidOperationException($"{doc.Source}: a {frame} is too wide to sit beside the text. Leave out side=, or pick another frame.");
            }

            string size = Size(a, doc, layout, side is null ? "m" : "s");
            sizes = Sizes(size);
            classes = $" ph-{size}" + (side is null ? "" : $" ph-side ph-{side}");
        }
        else if (a.ContainsKey("Size") || a.ContainsKey("Side"))
        {
            throw new InvalidOperationException($"{doc.Source}: {layout} is always full width; size= and side= are for photo.");
        }

        string inside = Frames.Inside(frame, p, Zoom(p, alt, sizes, IsFirst(doc), a.GetString("Credit"), a.GetString("Depicts")), a.GetString("Caption"), a.GetString("Place"), a.GetString("Date"), a.GetString("Label"), doc.GetString(SiteKeys.InLanguage, "en"), a.GetString("Credit"));
        return $"<figure class=\"ph ph--{layout} f-{frame}{classes}\" style=\"{Style(p)}{Frames.Style(frame, p)}{FocusStyle(a.GetString("Focus"), doc, layout)}\">{inside}</figure>";
    }

    /// <summary>pair, grid and scatter: several pictures from "file | alt | note" lines.</summary>
    internal static string Row(string layout, KeyValuePair<string, string>[] args, string content, IDocument doc, string fallbackFrame, string sizes, string[] frames,
        Func<int, int, string>? extra = null, int min = 1, int max = 99, bool notes = true, string after = "")
    {
        IMetadata a = Args(args, "Caption");
        NoTagFocus(a, doc, layout);
        CheckDepicts(a, doc, layout);
        string frame = Frame(a, doc, layout, fallbackFrame, frames);
        var items = Lines(content, doc).ToList();
        if (items.Count == 0)
        {
            throw new InvalidOperationException($"{doc.Source}: {layout} has no photos. Put one \"file | alt text\" per line.");
        }
        if (items.Count < min || items.Count > max)
        {
            throw new InvalidOperationException($"{doc.Source}: {layout} takes {min} to {max} photos, not {items.Count}.");
        }

        string size = Size(a, doc, layout, "m");
        var photos = items.Select(i => Find(doc, i.File)).ToList();
        // A pair's width follows its photos' shapes, so its height stays inside the size box.
        string sum = photos.Sum(ph => ph.Aspect).ToString("0.###", CultureInfo.InvariantCulture);
        var sb = new StringBuilder($"<figure class=\"ph ph--{layout} f-{frame} ph-{size}\"><div class=\"ph-row\" style=\"--sum:{sum}\">");
        for (int i = 0; i < items.Count; i++)
        {
            // credit=/depicts= on the tag name the whole row: every photo in
            // it gets the same photographer / the author in frame, in the
            // caption and in the image schema alike.
            sb.Append(Item(photos[i], items[i].Alt, notes ? items[i].Note : null, sizes, IsFirst(doc), (extra?.Invoke(i, items.Count) ?? "") + FocusStyle(items[i].Focus, doc, layout), a.GetString("Credit"), a.GetString("Depicts")));
        }
        sb.Append(after).Append("</div>").Append(Caption(a.GetString("Caption"), a.GetString("Place"), a.GetString("Date"), a.GetString("Credit"), doc.GetString(SiteKeys.InLanguage, "en"))).Append("</figure>");
        return sb.ToString();
    }
}

/// <summary>One photo in the text column, unframed unless it (or the post's PhotoFrame) names a frame.</summary>
public sealed class PhotoShortcode : SyncShortcode
{
    public override ShortcodeResult Execute(KeyValuePair<string, string>[] args, string content, IDocument document, IExecutionContext context) =>
        PhotoHtml.Single("photo", args, document, document.GetString(PhotoHtml.FrameKey, Frames.None), "(min-width: 760px) 660px, calc(100vw - 52px)", Frames.ForPhoto);
}

/// <summary>One photo wider than the text: past the column on a big screen, edge to edge on a phone.</summary>
public sealed class WideShortcode : SyncShortcode
{
    public override ShortcodeResult Execute(KeyValuePair<string, string>[] args, string content, IDocument document, IExecutionContext context) =>
        PhotoHtml.Single("wide", args, document, Frames.None, "(min-width: 1180px) 880px, 100vw", Frames.ForWide);
}

/// <summary>Two photos side by side at the same height.</summary>
public sealed class PairShortcode : SyncShortcode
{
    public override ShortcodeResult Execute(KeyValuePair<string, string>[] args, string content, IDocument document, IExecutionContext context) =>
        PhotoHtml.Row("pair", args, content, document, Frames.None, "(min-width: 760px) 330px, 50vw", Frames.ForRows);
}

/// <summary>Rows of even height, each photo keeping its shape.</summary>
public sealed class GridShortcode : SyncShortcode
{
    public override ShortcodeResult Execute(KeyValuePair<string, string>[] args, string content, IDocument document, IExecutionContext context) =>
        PhotoHtml.Row("grid", args, content, document, Frames.None, "(min-width: 760px) 300px, 50vw", Frames.ForRows);
}

/// <summary>Old deckle-edged prints dropped on a table: tilted, overlapping a little, each with an optional handwritten note.</summary>
public sealed class ScatterShortcode : SyncShortcode
{
    public override ShortcodeResult Execute(KeyValuePair<string, string>[] args, string content, IDocument document, IExecutionContext context) =>
        PhotoHtml.Row("scatter", args, content, document, "deckle", "(min-width: 760px) 300px, 45vw", Frames.ForScatter);
}

/// <summary>
/// A scrolling story: each photo stays pinned while its part of the text goes by, then the
/// next one takes over. A line "@ file | alt" starts a step; Markdown below it is that step's text.
/// On a phone the steps simply stack.
/// </summary>
public sealed class StoryShortcode : SyncShortcode
{
    public override ShortcodeResult Execute(KeyValuePair<string, string>[] args, string content, IDocument document, IExecutionContext context)
    {
        IMetadata a = PhotoHtml.Args(args);
        PhotoHtml.NoTagFocus(a, document, "story");
        PhotoHtml.CheckDepicts(a, document, "story");
        string frame = PhotoHtml.Frame(a, document, "story", Frames.None, Frames.ForStory);

        var steps = new List<(string Head, StringBuilder Text)>();
        foreach (string line in (content ?? "").Replace("\r", "").Split('\n'))
        {
            if (line.TrimStart().StartsWith('@'))
            {
                steps.Add((line.TrimStart()[1..].Trim(), new StringBuilder()));
            }
            else if (steps.Count > 0)
            {
                steps[^1].Text.AppendLine(line);
            }
            else if (line.Trim().Length > 0)
            {
                throw new InvalidOperationException($"{document.Source}: a story starts with a photo line, \"@ file | alt text\"");
            }
        }
        if (steps.Count == 0)
        {
            throw new InvalidOperationException($"{document.Source}: story has no steps. Start each one with \"@ file | alt text\"");
        }

        var sb = new StringBuilder($"<div class=\"ph ph--story f-{frame}\">");
        foreach (var (head, text) in steps)
        {
            var (file, alt, _, focus) = PhotoHtml.Lines(head, document).Single();
            Photo p = PhotoHtml.Find(document, file);
            sb.Append($"<section class=\"st-step\"><div class=\"st-media ph-item\" style=\"{PhotoHtml.Style(p)}{PhotoHtml.FocusStyle(focus, document, "story")}\">")
              .Append(PhotoHtml.Zoom(p, alt, "(min-width: 1180px) 480px, (min-width: 900px) 52vw, 100vw", PhotoHtml.IsFirst(document), a.GetString("Credit"), a.GetString("Depicts")))
              .Append(PhotoHtml.Caption(null, null, null, a.GetString("Credit"), document.GetString(SiteKeys.InLanguage, "en")))
              .Append("</div><div class=\"st-text\">")
              .Append(PhotoHtml.MarkdownToHtml(text.ToString()))
              .Append("</div></section>");
        }
        sb.Append("</div>");
        return sb.ToString();
    }
}

/// <summary>
/// A magazine-style mosaic: one or two photos large, the rest small, in a tight grid.
/// Photos are cropped to fit their cells, so keep faces away from the edges.
/// </summary>
public sealed class MosaicShortcode : SyncShortcode
{
    // (columns, rows) of a 6-column grid, by how many photos there are.
    private static readonly Dictionary<int, (int C, int R)[]> Layouts = new()
    {
        [2] = new[] { (3, 2), (3, 2) },
        [3] = new[] { (4, 2), (2, 1), (2, 1) },
        [4] = new[] { (2, 2), (2, 2), (2, 1), (2, 1) },
        [5] = new[] { (3, 2), (3, 1), (3, 1), (3, 1), (3, 1) },
        [6] = new[] { (4, 2), (2, 1), (2, 1), (2, 1), (2, 1), (2, 1) },
    };

    public override ShortcodeResult Execute(KeyValuePair<string, string>[] args, string content, IDocument document, IExecutionContext context) =>
        PhotoHtml.Row("mosaic", args, content, document, Frames.None, "(min-width: 760px) 440px, 66vw", new[] { Frames.None },
            extra: (i, n) =>
            {
                var (c, r) = Layouts.TryGetValue(n, out var cells) ? cells[i] : (i % 5 == 0 ? (4, 2) : (2, 1));
                return $";--c:{c};--r:{r}";
            },
            min: 2, notes: false);
}

/// <summary>
/// A pile of prints: the whole set in the room of one photo. Point at it and the pile fans
/// out; open it and the arrow keys go through every photo.
/// </summary>
public sealed class StackShortcode : SyncShortcode
{
    public override ShortcodeResult Execute(KeyValuePair<string, string>[] args, string content, IDocument document, IExecutionContext context)
    {
        int count = PhotoHtml.Lines(content, document).Count();
        string lang = document.GetString(SiteKeys.InLanguage, "en");
        string label = Lang.N("photo.stack.count", count, lang);
        return PhotoHtml.Row("stack", args, content, document, Frames.None, "(min-width: 760px) 420px, 80vw", new[] { Frames.None },
            extra: (i, n) =>
            {
                double rest = i == 0 ? -1.5 : (i % 2 == 0 ? 1 : -1) * (3 + (i * 7 % 6));
                double spread = n == 1 ? 0 : (i - (n - 1) / 2.0) * Math.Min(42, 150.0 / n);
                string F(double v) => v.ToString("0.#", System.Globalization.CultureInfo.InvariantCulture);
                return $";--z:{n - i};--rot:{F(rest)}deg;--tx:{F((i % 3 - 1) * 6)}px;--ty:{F(i * 3)}px;--spread:{F(spread)}%";
            },
            min: 2, notes: false, after: Frames.Deco("ph-count", label));
    }
}

/// <summary>Photo-booth strips: up to four photos to a strip, more photos make more strips.</summary>
public sealed class BoothShortcode : SyncShortcode
{
    public override ShortcodeResult Execute(KeyValuePair<string, string>[] args, string content, IDocument document, IExecutionContext context)
    {
        IMetadata a = PhotoHtml.Args(args, "Caption");
        PhotoHtml.NoTagFocus(a, document, "booth");
        PhotoHtml.CheckDepicts(a, document, "booth");
        string size = PhotoHtml.Size(a, document, "booth", "m");
        var items = PhotoHtml.Lines(content, document).ToList();
        if (items.Count < 2)
        {
            throw new InvalidOperationException($"{document.Source}: booth takes at least 2 photos.");
        }

        string foot = string.Join(" · ", new[] { a.GetString("Place"), a.GetString("Date") }.Where(s => !string.IsNullOrWhiteSpace(s)).Select(s => PhotoHtml.Text(s!)));
        var sb = new StringBuilder($"<figure class=\"ph ph--booth f-none ph-{size}\"><div class=\"ph-row\">");
        foreach (var strip in items.Chunk(4))
        {
            sb.Append("<div class=\"bt-strip\">");
            foreach (var (file, alt, _, focus) in strip)
            {
                sb.Append(PhotoHtml.Item(PhotoHtml.Find(document, file), alt, null, "220px", PhotoHtml.IsFirst(document), PhotoHtml.FocusStyle(focus, document, "booth"), a.GetString("Credit"), a.GetString("Depicts")));
            }
            sb.Append(foot.Length > 0 ? $"<span class=\"bt-foot\">{foot}</span>" : "<span class=\"bt-foot\"></span>").Append("</div>");
        }
        sb.Append("</div>").Append(PhotoHtml.Caption(a.GetString("Caption"), null, null, a.GetString("Credit"), document.GetString(SiteKeys.InLanguage, "en"))).Append("</figure>");
        return sb.ToString();
    }
}

/// <summary>
/// A scrapbook page: two to six prints laid over each other at angles, each taped down.
/// Photos are cropped to their spots on the page.
/// </summary>
public sealed class CollageShortcode : SyncShortcode
{
    // left, top, width, height (all % of the page) and tilt, by how many photos there are
    private static readonly Dictionary<int, (double X, double Y, double W, double H, double R)[]> Layouts = new()
    {
        [2] = new[] { (2.0, 6.0, 54.0, 86.0, -3.0), (44.0, 10.0, 54.0, 84.0, 2.5) },
        [3] = new[] { (2.0, 8.0, 50.0, 80.0, -3.0), (48.0, 0.0, 48.0, 50.0, 3.0), (50.0, 48.0, 46.0, 50.0, -2.0) },
        [4] = new[] { (2.0, 3.0, 46.0, 48.0, -3.0), (50.0, 0.0, 46.0, 46.0, 2.5), (4.0, 50.0, 44.0, 48.0, 2.0), (48.0, 48.0, 48.0, 50.0, -2.0) },
        [5] = new[] { (1.0, 2.0, 38.0, 48.0, -3.0), (36.0, 0.0, 30.0, 40.0, 2.0), (64.0, 4.0, 35.0, 46.0, -2.0), (6.0, 50.0, 44.0, 48.0, 2.0), (46.0, 44.0, 50.0, 54.0, -1.5) },
        [6] = new[] { (1.0, 2.0, 34.0, 46.0, -3.0), (33.0, 0.0, 34.0, 42.0, 2.0), (66.0, 4.0, 33.0, 44.0, -2.0), (2.0, 50.0, 32.0, 48.0, 2.0), (32.0, 46.0, 36.0, 52.0, -1.0), (66.0, 50.0, 33.0, 46.0, 3.0) },
    };

    public override ShortcodeResult Execute(KeyValuePair<string, string>[] args, string content, IDocument document, IExecutionContext context) =>
        PhotoHtml.Row("collage", args, content, document, Frames.None, "(min-width: 760px) 360px, 50vw", new[] { Frames.None },
            extra: (i, n) =>
            {
                var (x, y, w, h, r) = Layouts[n][i];
                string F(double v) => v.ToString("0.#", System.Globalization.CultureInfo.InvariantCulture);
                return $";--x:{F(x)}%;--y:{F(y)}%;--cw:{F(w)}%;--ch:{F(h)}%;--rot:{F(r)}deg;--z:{i + 1}";
            },
            min: 2, max: 6, notes: false);
}
