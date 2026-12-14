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
/// so no two entries in a row look alike), id="..." (the link is made from the heading).
/// The place is also given to Google as the location of the photos in that entry.
/// </summary>
public sealed class MomentShortcode : SyncShortcode
{
    public static readonly string[] Looks = { "polaroid", "split", "full", "taped" };

    public override ShortcodeResult Execute(KeyValuePair<string, string>[] args, string content, IDocument document, IExecutionContext context)
    {
        IMetadata a = args.ToDictionary("Title", "Date", "Time", "Place", "Photo", "Alt", "Look", "Id");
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
        string id = Clean(a.GetString("Id")) ?? Moments.Id(title);
        string when = string.Join(" · ", new[] { date, time }.Where(x => x is not null));

        Photo? photo = file is null ? null : PhotoHtml.Find(document, file);
        string? alt = file is null ? null : PhotoHtml.RequireAlt(a.GetString("Alt"), file, document);

        var sb = new StringBuilder("<div class=\"moment\"").Append(look is null ? "" : $" data-look=\"{look}\"").Append('>');
        sb.Append("<header class=\"moment-head\">");
        if (when.Length > 0) sb.Append($"<p class=\"moment-date\">{PhotoHtml.Text(when)}</p>");
        sb.Append($"<h2 class=\"moment-h\" id=\"{PhotoHtml.Attr(id)}\"")
          .Append(place is null ? "" : $" data-place=\"{PhotoHtml.Attr(place)}\"")
          .Append(when.Length == 0 ? "" : $" data-date=\"{PhotoHtml.Attr(when)}\"")
          .Append(photo is null ? "" : $" data-thumb=\"{photo.Url(photo.Widths[0])}\"")
          .Append($">{PhotoHtml.Text(title)}</h2>");
        if (photo is null && place is not null) sb.Append(Place(place));
        sb.Append("</header>");

        if (photo is not null)
        {
            sb.Append($"<figure class=\"moment-photo\" style=\"{PhotoHtml.Style(photo)}\">")
              .Append(PhotoHtml.Zoom(photo, alt!, "(min-width: 1180px) 780px, (min-width: 760px) 620px, 100vw", PhotoHtml.IsFirst(document)))
              .Append(place is null ? "" : $"<figcaption>{Place(place)}</figcaption>")
              .Append("</figure>");
        }
        return sb.Append("</div>").ToString();
    }

    private static string? Clean(string? s) => string.IsNullOrWhiteSpace(s) ? null : s.Trim();

    private static string Place(string place) =>
        $"<span class=\"moment-place\"><svg class=\"i\" aria-hidden=\"true\"><use href=\"#i-pin\"/></svg>{PhotoHtml.Text(place)}</span>";
}

/// <summary>A moment as found in a rendered page.</summary>
public sealed record Moment(string Id, string Title, string? Place, string? Date, string? Thumb);

public static partial class Moments
{
    [GeneratedRegex(@"<h2 class=""moment-h"" id=""([^""]+)""(?: data-place=""([^""]*)"")?(?: data-date=""([^""]*)"")?(?: data-thumb=""([^""]*)"")?>(.*?)</h2>", RegexOptions.Singleline)]
    private static partial Regex Heading();

    /// <summary>"Night bus" → "night-bus"; Bangla headings keep their letters.</summary>
    public static string Id(string title) => Writing.Slug(title) is { Length: > 0 } s ? s : "moment";

    private static string? Group(Match m, int i) => m.Groups[i].Success ? System.Net.WebUtility.HtmlDecode(m.Groups[i].Value) : null;

    /// <summary>Every moment in some HTML, in page order.</summary>
    public static IReadOnlyList<Moment> In(string html) => Heading().Matches(html)
        .Select(m => new Moment(m.Groups[1].Value, Group(m, 5)!, Group(m, 2), Group(m, 3), Group(m, 4)))
        .ToList();

    [GeneratedRegex(@"<div class=""moment""(?: data-look=""([a-z]+)"")?>")]
    private static partial Regex Start();

    /// <summary>
    /// Wraps each moment and everything under it, up to the next moment, in a
    /// &lt;section class="leg leg--&lt;look&gt;"&gt;. A moment's own look wins; otherwise the
    /// looks take turns. Text before the first moment stays as it is.
    /// </summary>
    public static string Wrap(string html)
    {
        var starts = Start().Matches(html).ToList();
        if (starts.Count == 0) return html;
        var sb = new StringBuilder(html[..starts[0].Index]);
        for (int i = 0; i < starts.Count; i++)
        {
            int end = i + 1 < starts.Count ? starts[i + 1].Index : html.Length;
            string look = starts[i].Groups[1].Success ? starts[i].Groups[1].Value : MomentShortcode.Looks[i % MomentShortcode.Looks.Length];
            // The moment itself, then what happened under it, in a body of its own so the
            // side-by-side looks can put the photo on one side and all of the text on the other.
            string part = html[starts[i].Index..end];
            int head = part.IndexOf("</header>", StringComparison.Ordinal) + "</header>".Length;
            int split = part.AsSpan(head).StartsWith("<figure class=\"moment-photo\"")
                ? part.IndexOf("</figure></div>", head, StringComparison.Ordinal) + "</figure></div>".Length
                : head + "</div>".Length;
            sb.Append($"<section class=\"leg leg--{look}\">")
              .Append(part[..split])
              .Append("<div class=\"leg-body\">").Append(part[split..]).Append("</div></section>");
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
