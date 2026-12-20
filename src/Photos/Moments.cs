using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using Statiq.Common;

namespace Site.Photos;

/// <summary>
/// One entry in a trip story: when it happened, a short heading, its photo with the place
/// printed under it, and then (in Markdown, after a blank line) what happened. Everything up
/// to the next moment belongs to it, so a trip can grow one entry at a time.
///
///   &lt;?! moment "Night bus" date="12 Aug 2026" place="Sayedabad, Dhaka" photo="night-bus.jpg" alt="..." /?&gt;
///
/// Optional: time="11:40 pm", look="polaroid|split|full|taped" (otherwise the looks take turns,
/// in an order of the post's own, so no two entries in a row look alike and no two trips
/// start alike), id="..." (the link is made from the heading).
/// frame="..." puts the photo in one of a few frames instead of the look's own print; the
/// look then only places it. The place is also given to Google as the location of the photos
/// in that entry. focus="30% 20%" is the part of the photo a crop must keep (see
/// PhotoHtml.FocusStyle); it also steers the small thumb in the entries list.
/// </summary>
public sealed class MomentShortcode : SyncShortcode
{
    public static readonly string[] Looks = { "polaroid", "split", "full", "taped" };

    /// <summary>
    /// The frames a moment's photo can take: the ones that suit a trip and hold up at this
    /// size. Fewer than a photo gets, so an entry can't be dressed into a mess.
    /// </summary>
    public static readonly string[] FramesFor = { "boarding-pass", "postcard", "window", "deckle", "corners", "washi", "matted", "torn", "ambient" };

    /// <summary>Too wide for the half column of split and taped: these go in a centred look.</summary>
    public static readonly string[] Wide = { "boarding-pass", "postcard" };

    public override ShortcodeResult Execute(KeyValuePair<string, string>[] args, string content, IDocument document, IExecutionContext context)
    {
        IMetadata a = args.ToDictionary("Title", "Date", "Time", "Place", "Photo", "Alt", "Look", "Id", "Frame", "Focus", "Caption", "Credit", "Depicts");
        string title = a.GetString("Title")?.Trim() is { Length: > 0 } t
            ? t
            : throw new InvalidOperationException($"{document.Source}: a moment needs a heading, as in <?! moment \"Night bus\" date=\"12 Aug 2026\" photo=\"bus.jpg\" alt=\"...\" /?>");
        string? date = Clean(a.GetString("Date"));
        string? time = Clean(a.GetString("Time"));
        string? place = Clean(a.GetString("Place"));
        string? file = Clean(a.GetString("Photo"));
        string? look = Clean(a.GetString("Look"))?.ToLowerInvariant();
        if (look is not null && !Looks.Contains(look))
        {
            throw new InvalidOperationException($"{document.Source}: moment \"{title}\" can't use look=\"{look}\". Looks: {string.Join(", ", Looks)}.");
        }
        string? frame = Clean(a.GetString("Frame"))?.ToLowerInvariant() is { } f ? Frames.Resolve(f) : null;
        if (frame is not null && !FramesFor.Contains(frame))
        {
            throw new InvalidOperationException($"{document.Source}: moment \"{title}\" can't use frame=\"{frame}\". Frames: {string.Join(", ", FramesFor)}.");
        }
        if (Clean(a.GetString("Photo")) is null
            && (Clean(a.GetString("Caption")) is not null || Clean(a.GetString("Credit")) is not null || Clean(a.GetString("Depicts")) is not null))
        {
            throw new InvalidOperationException($"{document.Source}: moment \"{title}\" has caption/credit/depicts but no photo.");
        }
        if (frame is not null && Clean(a.GetString("Photo")) is null)
        {
            throw new InvalidOperationException($"{document.Source}: moment \"{title}\" has frame=\"{frame}\" but no photo.");
        }
        PhotoHtml.CheckDepicts(a, document, $"moment \"{title}\"");
        string focus = PhotoHtml.FocusStyle(a.GetString("Focus"), document, $"moment \"{title}\"");
        if (focus.Length > 0 && Clean(a.GetString("Photo")) is null)
        {
            throw new InvalidOperationException($"{document.Source}: moment \"{title}\" has focus= but no photo.");
        }
        bool wide = frame is not null && Wide.Contains(frame);
        if (wide && look is "split" or "taped")
        {
            throw new InvalidOperationException($"{document.Source}: moment \"{title}\": a {frame} is too wide for look=\"{look}\". Use polaroid or full, or leave look out.");
        }
        string id = Clean(a.GetString("Id")) ?? Moments.Id(title);
        string when = string.Join(" · ", new[] { date, time }.Where(x => x is not null));

        Photo? photo = file is null ? null : PhotoHtml.Find(document, file);
        string? alt = file is null ? null : PhotoHtml.RequireAlt(a.GetString("Alt"), file, document);

        var sb = new StringBuilder("<div class=\"moment\"").Append(look is null ? "" : $" data-look=\"{look}\"").Append(wide ? " data-wide" : "").Append('>');
        sb.Append("<header class=\"moment-head\">");
        if (when.Length > 0) sb.Append($"<p class=\"moment-date\">{PhotoHtml.Text(when)}</p>");
        sb.Append($"<h2 class=\"moment-h\" id=\"{PhotoHtml.Attr(id)}\"")
          .Append(place is null ? "" : $" data-place=\"{PhotoHtml.Attr(place)}\"")
          .Append(when.Length == 0 ? "" : $" data-date=\"{PhotoHtml.Attr(when)}\"")
          .Append(photo is null ? "" : $" data-thumb=\"{photo.Url(photo.Widths[0])}\"")
          .Append(focus.Length == 0 ? "" : $" data-focus=\"{focus[";--focus:".Length..]}\"")
          .Append($">{PhotoHtml.Text(title)}</h2>");
        // A framed photo carries the place only if its frame prints it (the route on a pass, the postmark).
        if ((photo is null || (frame is not null && !wide)) && place is not null) sb.Append(Place(place));
        sb.Append("</header>");

        if (photo is not null && frame is not null)
        {
            string lang = document.GetString(SiteKeys.InLanguage, "en");
            string zoom = PhotoHtml.Zoom(photo, alt!, "(min-width: 1180px) 780px, (min-width: 760px) 620px, 100vw", PhotoHtml.IsFirst(document), a.GetString("Credit"), a.GetString("Depicts"));
            string inside = Frames.Inside(frame, photo, zoom, a.GetString("Caption"), wide ? place : null, wide ? date : null, null, lang, a.GetString("Credit"));
            sb.Append($"<figure class=\"moment-frame ph ph--photo f-{frame} ph-m\" style=\"{PhotoHtml.Style(photo)}{Frames.Style(frame, photo)}{focus}\">")
              .Append(inside)
              .Append("</figure>");
        }
        else if (photo is not null)
        {
            string lang = document.GetString(SiteKeys.InLanguage, "en");
            string? caption = a.GetString("Caption");
            string credit = PhotoHtml.Credit(a.GetString("Credit"), lang);
            sb.Append($"<figure class=\"moment-photo\" style=\"{PhotoHtml.Style(photo)}{focus}\">")
              .Append(PhotoHtml.Zoom(photo, alt!, "(min-width: 1180px) 780px, (min-width: 760px) 620px, 100vw", PhotoHtml.IsFirst(document), a.GetString("Credit"), a.GetString("Depicts")))
              .Append(place is null && string.IsNullOrWhiteSpace(caption) && credit.Length == 0
                  ? ""
                  : $"<figcaption>{(string.IsNullOrWhiteSpace(caption) ? "" : $"<span class=\"ph-cap\">{PhotoHtml.Text(caption)}</span>")}{(place is null ? "" : Place(place))}{credit}</figcaption>")
              .Append("</figure>");
        }
        return sb.Append("</div>").ToString();
    }

    private static string? Clean(string? s) => string.IsNullOrWhiteSpace(s) ? null : s.Trim();

    private static string Place(string place) =>
        $"<span class=\"moment-place\"><svg class=\"i\" aria-hidden=\"true\"><use href=\"#i-pin\"/></svg>{PhotoHtml.Text(place)}</span>";
}

/// <summary>A moment as found in a rendered page.</summary>
public sealed record Moment(string Id, string Title, string? Place, string? Date, string? Thumb, string? Focus = null);

public static partial class Moments
{
    [GeneratedRegex(@"<h2 class=""moment-h"" id=""([^""]+)""(?: data-place=""([^""]*)"")?(?: data-date=""([^""]*)"")?(?: data-thumb=""([^""]*)"")?(?: data-focus=""([^""]*)"")?>(.*?)</h2>", RegexOptions.Singleline)]
    private static partial Regex Heading();

    /// <summary>"Night bus" → "night-bus"; Bangla headings keep their letters.</summary>
    public static string Id(string title) => Writing.Slug(title) is { Length: > 0 } s ? s : "moment";

    private static string? Group(Match m, int i) => m.Groups[i].Success ? System.Net.WebUtility.HtmlDecode(m.Groups[i].Value) : null;

    /// <summary>Every moment in some HTML, in page order.</summary>
    public static IReadOnlyList<Moment> In(string html) => Heading().Matches(html)
        .Select(m => new Moment(m.Groups[1].Value, Group(m, 6)!, Group(m, 2), Group(m, 3), Group(m, 4), Group(m, 5)))
        .ToList();

    [GeneratedRegex(@"<div class=""moment""(?: data-look=""([a-z]+)"")?( data-wide)?>")]
    private static partial Regex Start();

    /// <summary>A chapter heading: an h2 that is not a moment's own heading.</summary>
    [GeneratedRegex(@"<h2(?![^>]*class=""[^""]*moment-h)[^>]*>")]
    private static partial Regex ChapterHeading();

    /// <summary>
    /// The looks in the order this post takes them: the four, shuffled by the post's address,
    /// so every trip has its own rhythm (and both languages of a post the same one).
    /// </summary>
    public static string[] Order(string seed)
    {
        var rnd = new Seeded(seed);
        var keys = MomentShortcode.Looks.Select(_ => rnd.Next()).ToArray();
        return Enumerable.Range(0, keys.Length).OrderBy(i => keys[i]).Select(i => MomentShortcode.Looks[i]).ToArray();
    }

    /// <summary>
    /// The look of each moment: its own if it names one; otherwise the next in the post's
    /// order that isn't the one just before it, and, for a wide frame, a centred one.
    /// </summary>
    public static List<string> LooksFor(IEnumerable<(string? Look, bool Wide)> moments, string seed)
    {
        string[] order = Order(seed);
        var out_ = new List<string>();
        int k = 0;
        string? prev = null;
        foreach (var (own, wide) in moments)
        {
            string? look = own;
            for (int t = 0; look is null && t < order.Length; t++)
            {
                string c = order[(k + t) % order.Length];
                if (c == prev || (wide && c is "split" or "taped")) continue;
                look = c;
                k += t + 1;
            }
            look ??= wide ? "polaroid" : order[k++ % order.Length];
            out_.Add(look);
            prev = look;
        }
        return out_;
    }

    /// <summary>
    /// Wraps each moment and everything under it, up to the next moment — and,
    /// in a novel only, up to the next chapter heading (a non-moment h2, so the
    /// chapter stays a direct child of the prose and keeps its opener style) — in a
    /// &lt;section class="leg leg--&lt;look&gt;"&gt;. A moment's own look wins; otherwise the
    /// looks take turns (see LooksFor). Text before the first moment stays as it is.
    /// seed: the post's address, which picks the order.
    /// </summary>
    public static string Wrap(string html, string seed = "", bool novel = false)
    {
        var starts = Start().Matches(html).ToList();
        if (starts.Count == 0) return html;
        var looks = LooksFor(starts.Select(m => (m.Groups[1].Success ? m.Groups[1].Value : null, m.Groups[2].Success)), seed);
        var sb = new StringBuilder(html[..starts[0].Index]);
        for (int i = 0; i < starts.Count; i++)
        {
            int end = i + 1 < starts.Count ? starts[i + 1].Index : html.Length;
            // In a novel a chapter heading ends the leg: the chapter and
            // everything after it (until the next moment) stays outside, as
            // ordinary prose. An ordinary post's ## is just a heading inside
            // the leg, as it was before novels existed.
            if (novel)
            {
                var chapter = ChapterHeading().Match(html, starts[i].Index, end - starts[i].Index);
                if (chapter.Success) end = chapter.Index;
            }
            string look = looks[i];
            // The moment itself, then what happened under it, in a body of its own so the
            // side-by-side looks can put the photo on one side and all of the text on the other.
            string part = html[starts[i].Index..end];
            int head = part.IndexOf("</header>", StringComparison.Ordinal) + "</header>".Length;
            int split = part.AsSpan(head).StartsWith("<figure class=\"moment-")
                ? part.IndexOf("</figure></div>", head, StringComparison.Ordinal) + "</figure></div>".Length
                : head + "</div>".Length;
            sb.Append($"<section class=\"leg leg--{look}\">")
              .Append(part[..split])
              .Append("<div class=\"leg-body\">").Append(part[split..]).Append("</div></section>");
            int next = i + 1 < starts.Count ? starts[i + 1].Index : html.Length;
            if (end < next) sb.Append(html[end..next]);
        }
        return sb.ToString();
    }

    /// <summary>Where each moment heading starts in the HTML, with its place, for photos that follow it.</summary>
    internal static IReadOnlyList<(int At, string? Place)> Places(string html) => Heading().Matches(html)
        .Select(m => (m.Index, m.Groups[2].Success ? System.Net.WebUtility.HtmlDecode(m.Groups[2].Value) : (string?)null))
        .ToList();
}

/// <summary>
/// A small pile of prints: a post's photos dropped on the page, in lists, on the pinned shelf
/// and (drawn by src/Og) on its social card. A post picks them with "PilePhotos:"; otherwise
/// they are its cover and then its photos in page order. The build writes one way of laying
/// them out, so the pile looks right before any script runs; site.js then tosses each pile
/// afresh on every visit, so it never sits the same way twice.
/// </summary>
public static class Pile
{
    public const string Key = "PilePhotos";
    public const int Most = 3;

    /// <summary>The photos for a post's pile, cover first, at most three.</summary>
    public static IReadOnlyList<Photo> For(Post post, string html)
    {
        IDocument doc = post.Document;
        var chosen = doc.GetList<string>(Key);
        if (chosen is { Count: > 0 })
        {
            return chosen.Take(Most).Select(f => PhotoHtml.Find(doc, f)).ToList();
        }

        var photos = new List<Photo>();
        if (post.Cover is { } cover) photos.Add(cover);
        foreach (PagePhoto p in PagePhotos.In(html))
        {
            if (photos.Count >= Most) break;
            if (PhotoLibrary.FromUrl(p.Url) is { } found && photos.All(x => x.Url(x.Largest) != found.Url(found.Largest)))
            {
                photos.Add(found);
            }
        }
        return photos;
    }

    /// <summary>
    /// The pile's HTML. The first photo lies on top. Each print carries its tilt and offset
    /// as numbers (--r degrees, --x and --y in the pile's own unit), seeded by the post's link.
    /// </summary>
    public static string Html(IReadOnlyList<Photo> photos, string seed, string size)
    {
        if (photos.Count == 0) return "";
        var rnd = new Seeded(seed);
        var sb = new StringBuilder($"<span class=\"pile pile--{size}\" data-n=\"{photos.Count}\" aria-hidden=\"true\">");
        // Bottom of the pile first, so the cover is painted last, on top.
        for (int i = photos.Count - 1; i >= 0; i--)
        {
            Photo p = photos[i];
            var (r, x, y) = Toss(rnd, i, photos.Count);
            string F(double v) => v.ToString("0.#", CultureInfo.InvariantCulture);
            int w = p.Widths[0];
            sb.Append($"<span class=\"pile-p\" style=\"{PhotoHtml.Style(p)};--r:{F(r)};--x:{F(x)};--y:{F(y)}\">")
              .Append($"<img src=\"{p.Url(w)}\" width=\"{w}\" height=\"{p.HeightAt(w)}\" alt=\"\" loading=\"lazy\" decoding=\"async\"></span>");
        }
        return sb.Append("</span>").ToString();
    }

    /// <summary>
    /// How one print lands: the top one nearly straight, the ones under it tilted a little and
    /// nudged out to either side, so only their edges show: a tidy stack, not a spill.
    /// _PileToss.cshtml uses the same ranges.
    /// </summary>
    public static (double Rot, double X, double Y) Toss(Seeded rnd, int i, int n)
    {
        if (i == 0)
        {
            return (rnd.Between(-2.5, 2.5), rnd.Between(-2, 2), rnd.Between(-1.5, 1.5));
        }
        double side = i % 2 == 1 ? -1 : 1;
        if (rnd.Next() < 0.5) side = -side;
        return (side * rnd.Between(4, 7), side * rnd.Between(5, 9), rnd.Between(-3, 3));
    }
}

/// <summary>A small repeatable random source: the same seed gives the same numbers every build.</summary>
public sealed class Seeded
{
    private uint _h = 2166136261;

    public Seeded(string seed)
    {
        foreach (char c in seed)
        {
            _h = (_h ^ c) * 16777619;
        }
    }

    public double Next()
    {
        _h = _h * 1664525 + 1013904223;
        return (_h >> 8) / 16777216.0;
    }

    public double Between(double min, double max) => min + Next() * (max - min);
}

/// <summary>One pinned post as an index card on a section's page (_IndexCard.cshtml): its photo and its number on the shelf.</summary>
public sealed record PinCard(Post Post, Photo Photo, int No);
