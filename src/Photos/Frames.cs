using System.Text;

namespace Site.Photos;

/// <summary>
/// The frames a photo can sit in. Each one is a real object from a trip or a life event
/// (a boarding pass, a receipt, a case file), so the frame itself tells part of the story.
/// A frame can be named directly or by the mood it suits: frame="travel" is a boarding pass.
/// The look lives in site.css under "frames"; this file writes the parts each frame needs.
/// </summary>
public static class Frames
{
    /// <summary>No frame: the photo on its own, softly rounded.</summary>
    public const string None = "none";

    /// <summary>Mood → frame. These are also the names shown in README.md.</summary>
    public static readonly IReadOnlyDictionary<string, string> Moods = new Dictionary<string, string>
    {
        ["travel"] = "boarding-pass",
        ["arrival"] = "postcard",
        ["relax"] = "window",
        ["mission"] = "dossier",
        ["trouble"] = "caution",
        ["struggle"] = "stained",
        ["success"] = "gilded",
        ["milestone"] = "newspaper",
        ["everyday"] = "receipt",
        ["nostalgia"] = "deckle",
        ["family"] = "corners",
        ["rough"] = "torn",
        ["peaceful"] = "ambient",
        ["calm"] = "matted",
        ["cozy"] = "washi",
    };

    /// <summary>Frames for one photo (photo shortcode): every frame.</summary>
    public static readonly string[] ForPhoto =
    {
        None, "boarding-pass", "postcard", "window",
        "dossier", "evidence", "classified", "surveillance",
        "caution", "cracked", "glitch",
        "stained", "gilded",
        "newspaper", "magazine", "gazette",
        "receipt", "deckle", "corners", "torn",
        "matted", "ambient", "washi",
    };

    /// <summary>Frames laid out sideways (photo and stub, photo and message): too wide for side=.</summary>
    public static readonly string[] TooWideForSide = { "boarding-pass", "postcard" };

    public static readonly string[] ForWide = { None, "ambient", "gilded", "caution", "cracked", "glitch", "surveillance", "corners", "torn" };
    public static readonly string[] ForRows = { None, "deckle", "corners" };
    public static readonly string[] ForScatter = { "deckle", "corners", None };
    public static readonly string[] ForStory = { None, "deckle", "corners", "window" };

    public static string Resolve(string name) =>
        Moods.TryGetValue(name, out string? frame) ? frame : name;

    /// <summary>Everything inside the &lt;figure&gt; of a single photo, in this frame.</summary>
    public static string Inside(string frame, Photo p, string zoom, string? caption, string? place, string? date, string? label, string lang)
    {
        bool bn = lang == "bn";
        string T(string en, string b) => bn ? b : en;
        string cap = string.IsNullOrWhiteSpace(caption) ? "" : $"<span class=\"ph-cap\">{PhotoHtml.Text(caption)}</span>";
        string where = Where(place, date);
        var rnd = new Seeded(p.Folder + "/" + p.Name);

        switch (frame)
        {
            case "boarding-pass":
            {
                var (from, to) = Route(place, T("Home", "বাসা"));
                string row = Field(T("Date", "তারিখ"), string.IsNullOrWhiteSpace(date) ? "—" : PhotoHtml.Text(date))
                    + Field(T("Seat", "সিট"), Deco("", $"{rnd.Next(2, 30)}{"ABCD"[rnd.Next(0, 4)]}"))
                    + Field(T("Gate", "গেট"), Deco("", rnd.Next(1, 12).ToString("00")));
                return zoom
                    + "<figcaption>"
                    + Deco("bp-head", label ?? T("Boarding pass", "বোর্ডিং পাস"))
                    + $"<span class=\"bp-route\"><span>{Small(T("From", "থেকে"))}{from}</span><i aria-hidden=\"true\">✈</i><span>{Small(T("To", "গন্তব্য"))}{to}</span></span>"
                    + $"<span class=\"bp-row\">{row}</span>"
                    + cap
                    + "<span class=\"bp-code\" aria-hidden=\"true\"></span>"
                    + "</figcaption>";
            }

            case "dossier":
                return Deco("ds-tab", $"{T("File", "ফাইল")} {rnd.Next(1, 99):00}")
                    + "<span class=\"ds-clip\" aria-hidden=\"true\"></span>"
                    + zoom
                    + Deco("ds-stamp", label ?? T("Mission", "মিশন"))
                    + Caption(cap, where);

            case "caution":
            {
                string word = (label ?? T("Caution", "সাবধান")).Trim().ToUpperInvariant();
                string tape = string.Join("\u00a0\u00a0▲\u00a0\u00a0", Enumerable.Repeat(word, 10));
                return Deco("ct-tape ct-tape--a", tape) + Deco("ct-tape ct-tape--b", tape) + zoom + Caption(cap, where);
            }

            case "stained":
                return "<span class=\"sn-ring\" aria-hidden=\"true\"></span>" + zoom + Caption(cap, where);

            case "newspaper":
            {
                // The caption is the headline, so it comes first.
                string mast = label ?? T("The Notebook Times", "খাতার খবর");
                string dateline = where.Length > 0 ? where : Deco("ph-where", T("Late edition", "শেষ সংস্করণ"));
                return "<figcaption>"
                    + Deco("np-mast", mast)
                    + (cap.Length > 0 ? cap : "")
                    + dateline
                    + "</figcaption>"
                    + zoom
                    + "<span class=\"np-lines\" aria-hidden=\"true\"></span>";
            }

            case "receipt":
            {
                string head = string.IsNullOrWhiteSpace(place) ? Deco("", T("Receipt", "রসিদ")) : PhotoHtml.Text(place!);
                string when = string.IsNullOrWhiteSpace(date) ? "" : $"<span>{PhotoHtml.Text(date!)}</span>";
                return $"<span class=\"rc-head\"><b>{head}</b>{when}{Deco("", $"#{rnd.Next(1000, 9999)}")}</span>"
                    + zoom
                    + "<figcaption>"
                    + cap
                    + $"<span class=\"rc-total\">{Deco("", T("Total", "মোট"))}{(label is null ? Deco("", T("worth it", "পুরোটাই উসুল")) : $"<span>{PhotoHtml.Text(label)}</span>")}</span>"
                    + Deco("rc-foot", T("Thank you · come again", "ধন্যবাদ · আবার আসবেন"))
                    + "<span class=\"bp-code\" aria-hidden=\"true\"></span>"
                    + "</figcaption>";
            }

            case "evidence":
            {
                string tag = label ?? $"{T("Exhibit", "প্রমাণ")} {"ABCDEFGH"[rnd.Next(0, 8)]}";
                return "<span class=\"ev-pin\" aria-hidden=\"true\"></span><span class=\"ev-string\" aria-hidden=\"true\"></span>"
                    + zoom
                    + $"<figcaption>{Deco("ev-tag", tag)}{cap}{where}</figcaption>";
            }

            case "classified":
            {
                string head = label ?? T("Top secret · eyes only", "অতি গোপন · শুধু আপনার জন্য");
                var bars = new StringBuilder();
                for (int i = 0; i < 5; i++)
                {
                    bars.Append($"<i style=\"width:{rnd.Next(14, 44)}%\"></i>");
                }
                return Deco("cl-head", head)
                    + zoom
                    + "<figcaption>"
                    + cap
                    + $"<span class=\"cl-bars\" aria-hidden=\"true\">{bars}</span>"
                    + $"<span class=\"ph-where\">{Deco("", $"{T("Case no.", "কেস নং")} {rnd.Next(10, 99)}-{rnd.Next(100, 999)}" + (where.Length > 0 ? " · " : ""))}{Plain(place, date)}</span>"
                    + "</figcaption>";
            }

            case "surveillance":
            {
                string stamp = string.IsNullOrWhiteSpace(date) ? Deco("", $"{rnd.Next(0, 24):00}:{rnd.Next(0, 60):00}:{rnd.Next(0, 60):00}") : $"<span>{PhotoHtml.Text(date!)}</span>";
                string spot = string.IsNullOrWhiteSpace(place) ? "<span></span>" : $"<span>{PhotoHtml.Text(place!)}</span>";
                string hud = "<span class=\"sv-hud\">"
                    + $"<b data-t=\"REC\" aria-hidden=\"true\"></b>{Deco("", $"CAM {rnd.Next(1, 16):00}")}{stamp}{spot}"
                    + "</span>";
                return Over(zoom, hud) + Caption(cap, "");
            }

            case "cracked":
                return Over(zoom, Cracks(rnd)) + Caption(cap, where);

            case "glitch":
            {
                string tag = label ?? T("No signal", "সংকেত নেই");
                return Over(zoom, "<span class=\"gl gl-c\" aria-hidden=\"true\"></span><span class=\"gl gl-r\" aria-hidden=\"true\"></span><span class=\"gl gl-s\" aria-hidden=\"true\"></span>" + Deco("gl-tag", tag))
                    + Caption(cap, where);
            }

            case "magazine":
            {
                string mast = label ?? T("Notebook", "খাতা");
                string issue = $"{T("No.", "সংখ্যা")} {rnd.Next(1, 60)}" + (string.IsNullOrWhiteSpace(date) ? "" : " · " + date!.Trim());
                return Over(zoom, Deco("mg-mast", mast) + Deco("mg-issue", issue) + "<span class=\"mg-code\" aria-hidden=\"true\"><span class=\"bp-code\"></span></span>")
                    + (cap.Length == 0 && string.IsNullOrWhiteSpace(place) ? "" : $"<figcaption>{cap}{(string.IsNullOrWhiteSpace(place) ? "" : $"<span class=\"ph-where\">{PhotoHtml.Text(place!)}</span>")}</figcaption>");
            }

            case "gazette":
            {
                string mast = label ?? T("The Daily Notebook", "দৈনিক খাতা");
                string line = $"{T("Extra", "বিশেষ সংখ্যা")} · " + (string.IsNullOrWhiteSpace(date) ? "" : date!.Trim() + " · ") + T("Price one taka", "মূল্য এক টাকা");
                return "<figcaption>"
                    + Deco("gz-mast", mast)
                    + Deco("gz-line", line)
                    + cap
                    + (string.IsNullOrWhiteSpace(place) ? "" : $"<span class=\"ph-where\">{PhotoHtml.Text(place!)}</span>")
                    + "</figcaption>"
                    + zoom
                    + "<span class=\"np-lines gz-lines\" aria-hidden=\"true\"></span>";
            }

            case "washi":
                return "<span class=\"wa wa-a\" aria-hidden=\"true\"></span><span class=\"wa wa-b\" aria-hidden=\"true\"></span>" + zoom + Caption(cap, where);

            default:
                return zoom + Caption(cap, where);
        }
    }

    /// <summary>Puts decoration inside the picture's link, over the photo.</summary>
    private static string Over(string zoom, string html) => zoom[..zoom.LastIndexOf("</a>", StringComparison.Ordinal)] + html + "</a>";

    private static string Plain(string? place, string? date) =>
        string.Join(" · ", new[] { place, date }.Where(s => !string.IsNullOrWhiteSpace(s)).Select(s => PhotoHtml.Text(s!)));

    /// <summary>Cracked glass: jagged lines out from an impact point, and a ring of shards round it.</summary>
    private static string Cracks(Seeded rnd)
    {
        double cx = rnd.Next(55, 75), cy = rnd.Next(25, 45);
        var d = new StringBuilder();
        int spokes = 11;
        var inner = new List<(double X, double Y)>();
        var ring = new List<(double X, double Y)>();
        for (int k = 0; k < spokes; k++)
        {
            double angle = (k * 360.0 / spokes + rnd.Next(-12, 12)) * Math.PI / 180;
            double x = cx, y = cy, a = angle;
            d.Append($"M{x:0.#} {y:0.#}");
            for (int step = 0; step < 24 && x is > -2 and < 102 && y is > -2 and < 102; step++)
            {
                double len = rnd.Next(5, 13);
                a += rnd.Next(-16, 16) * Math.PI / 180;
                x += Math.Cos(a) * len;
                y += Math.Sin(a) * len;
                d.Append($"L{x:0.#} {y:0.#}");
                if (step == 0) inner.Add((x, y));
                if (step == 1) ring.Add((x, y));
            }
        }
        // shards: short links between neighbouring spokes
        for (int k = 0; k < inner.Count; k++)
        {
            var (x1, y1) = inner[k];
            var (x2, y2) = inner[(k + 1) % inner.Count];
            d.Append($"M{x1:0.#} {y1:0.#}L{x2:0.#} {y2:0.#}");
            if (k < ring.Count && rnd.Next(0, 3) > 0)
            {
                var (rx1, ry1) = ring[k];
                var (rx2, ry2) = ring[(k + 1) % ring.Count];
                d.Append($"M{rx1:0.#} {ry1:0.#}L{rx2:0.#} {ry2:0.#}");
            }
        }
        string path = d.ToString();
        return "<svg class=\"ck\" viewBox=\"0 0 100 100\" preserveAspectRatio=\"none\" aria-hidden=\"true\">"
            + $"<path class=\"ck-s\" d=\"{path}\"/><path class=\"ck-l\" d=\"{path}\"/></svg>"
            + $"<span class=\"ck-hit\" style=\"left:{cx}%;top:{cy}%\" aria-hidden=\"true\"></span>";
    }

    /// <summary>Extra inline style a frame needs for one photo: torn and newspaper edges are drawn per photo.</summary>
    public static string Style(string frame, Photo p) => frame switch
    {
        "torn" => ";" + PhotoHtml.TornEdge(p.Folder + "/" + p.Name, 7),
        "newspaper" => ";" + PhotoHtml.TornEdge(p.Folder + "/" + p.Name + "/np", 4),
        _ => "",
    };

    private static string Caption(string cap, string where) =>
        cap.Length == 0 && where.Length == 0 ? "" : $"<figcaption>{cap}{where}</figcaption>";

    private static string Where(string? place, string? date)
    {
        string w = string.Join(" · ", new[] { place, date }.Where(s => !string.IsNullOrWhiteSpace(s)).Select(s => PhotoHtml.Text(s!)));
        return w.Length == 0 ? "" : $"<span class=\"ph-where\">{w}</span>";
    }

    private static string Field(string name, string value) => $"<span>{Small(name)}{value}</span>";

    private static string Small(string text) => $"<small data-t=\"{PhotoHtml.Attr(text)}\" aria-hidden=\"true\"></small>";

    /// <summary>
    /// Decoration that reads as text (a stamp, a masthead, a seat number) but isn't content.
    /// It is drawn by CSS from data-t, so search engines and screen readers don't take it
    /// for part of the post.
    /// </summary>
    public static string Deco(string cls, string text) =>
        $"<span{(cls.Length > 0 ? $" class=\"{cls}\"" : "")} data-t=\"{PhotoHtml.Attr(text)}\" aria-hidden=\"true\"></span>";

    /// <summary>"Dhaka → Bandarban", "Dhaka -> Bandarban" or "Dhaka to Bandarban"; one place is the destination.</summary>
    private static (string From, string To) Route(string? place, string home)
    {
        if (string.IsNullOrWhiteSpace(place))
        {
            return (home, "—");
        }

        foreach (string sep in new[] { "→", "->", " to ", " থেকে " })
        {
            int i = place.IndexOf(sep, StringComparison.OrdinalIgnoreCase);
            if (i > 0)
            {
                return (PhotoHtml.Text(place[..i]), PhotoHtml.Text(place[(i + sep.Length)..]));
            }
        }
        return (home, PhotoHtml.Text(place));
    }

    /// <summary>The same small "random" details (seat, gate, file number) every build for the same photo.</summary>
    private sealed class Seeded
    {
        private uint _h = 2166136261;

        public Seeded(string seed)
        {
            foreach (char c in seed)
            {
                _h = (_h ^ c) * 16777619;
            }
        }

        public int Next(int min, int max)
        {
            _h = _h * 1664525 + 1013904223;
            return min + (int)((_h >> 8) % (uint)(max - min));
        }
    }
}
