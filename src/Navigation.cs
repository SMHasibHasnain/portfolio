using System.Text.RegularExpressions;

namespace Site;

/// <summary>
/// A link in the header, the footer or on the home page, from data/nav.yml, data/footer.yml or
/// data/home.yml. Links are written as English paths; Bangla pages get /bn in front unless the
/// link is shared, external or has its own Bangla link.
/// </summary>
public sealed class SiteLink
{
    /// <summary>Header tabs: which part of the site this tab stands for.</summary>
    public string Key { get; set; } = "";
    /// <summary>Interface text key (data/strings), so the label follows the page's language.</summary>
    public string Label { get; set; } = "";
    /// <summary>Text shown as it is, in every language (a brand name, a path). Used when Label is empty.</summary>
    public string Text { get; set; } = "";
    public string Link { get; set; } = "";
    /// <summary>The link on Bangla pages, when it isn't simply /bn plus Link.</summary>
    public string Bn { get; set; } = "";
    /// <summary>The same URL in every language (no /bn in front).</summary>
    public bool Shared { get; set; }
    /// <summary>Show only on pages in this language ("en" or "bn").</summary>
    public string Only { get; set; } = "";
    public string Icon { get; set; } = "";
    public string Rel { get; set; } = "";
    /// <summary>Header tabs: the theme colour token (data/theme.yml) for the tab and its pages.</summary>
    public string Color { get; set; } = "";
    /// <summary>Header tabs: draw a divider before this tab.</summary>
    public bool Separator { get; set; }
    /// <summary>Header tabs: other first URL parts that count as this tab (now, uses ...).</summary>
    public List<string> Also { get; set; } = new();
    /// <summary>
    /// Show only when the page's language has some of these: "resources" hides a link to
    /// /resources/ until there is something to download.
    /// </summary>
    public string When { get; set; } = "";
    /// <summary>Footer: stands for the research profile links (Scholar, ORCID, Hugging Face) that profile.yml fills in.</summary>
    public bool Research { get; set; }

    private static readonly Regex Placeholder = new(@"\{(\w+)\}");

    public bool ShowsIn(string lang) => Only.Length == 0 || Only == lang;

    /// <summary>The link for a page in this language; empty when a {placeholder} in it has no value.</summary>
    public string Href(string lang)
    {
        string link;
        if (lang == "bn" && Bn.Length > 0)
        {
            link = Bn;                                  // its own Bangla link, as written
        }
        else if (Shared || !Link.StartsWith('/'))
        {
            link = Link;                                // the same everywhere, or external / {placeholder}
        }
        else
        {
            link = Writing.Prefix(lang) + Link;         // a page of this site, in the page's language
        }

        bool missing = false;
        link = Placeholder.Replace(link, m =>
        {
            string value = ProfileValue(m.Groups[1].Value);
            missing |= value.Length == 0;
            return value;
        });
        return missing ? "" : link;
    }

    public string Title(string lang) => Label.Length > 0 ? Lang.T(Label, lang) : Text;

    /// <summary>A profile.yml field by its name, for {github}-style placeholders in links.</summary>
    private static string ProfileValue(string name)
    {
        var property = typeof(Profile).GetProperty(name, System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.IgnoreCase)
            ?? throw new InvalidOperationException($"A link uses {{{name}}}, but data/profile.yml has no field \"{name}\".");
        return property.PropertyType == typeof(string)
            ? property.GetValue(SiteData.Profile) as string ?? ""
            : throw new InvalidOperationException($"A link uses {{{name}}}, but that profile.yml field isn't text.");
    }

    /// <summary>The links of a list that show on a page in this language, with their research links filled in.</summary>
    public static IEnumerable<(SiteLink Link, string Href)> For(IEnumerable<SiteLink> links, string lang)
    {
        foreach (SiteLink link in links.Where(l => l.ShowsIn(lang)))
        {
            if (link.Research)
            {
                foreach (var r in SiteData.Profile.ResearchLinks)
                {
                    yield return (new SiteLink { Text = r.Label, Link = r.Url, Icon = r.Icon, Rel = link.Rel }, r.Url);
                }
                continue;
            }
            string href = link.Href(lang);
            if (href.Length > 0)
            {
                yield return (link, href);
            }
        }
    }
}

/// <summary>data/nav.yml: the header tabs.</summary>
public sealed class NavData
{
    public List<SiteLink> Tabs { get; set; } = new();
}

/// <summary>data/footer.yml: the footer's link columns and its last line.</summary>
public sealed class FooterData
{
    public List<FooterColumn> Columns { get; set; } = new();
    /// <summary>Where "Built with ..." on the last line goes.</summary>
    public string BuiltWithLink { get; set; } = "";
}

public sealed class FooterColumn
{
    public string Heading { get; set; } = "";
    /// <summary>Show each link's icon (the "elsewhere" column).</summary>
    public bool Icons { get; set; }
    public List<SiteLink> Links { get; set; } = new();
}

/// <summary>data/home.yml proof: the line of facts under the intro. Hidden unless Show is true.</summary>
public sealed class HomeProof
{
    public bool Show { get; set; }
    public List<string> Items { get; set; } = new();
    public List<string> ItemsBn { get; set; } = new();

    /// <summary>The facts in that language; Bangla falls back to English when it has none.</summary>
    public List<string> In(string lang) => lang == "bn" && ItemsBn.Count > 0 ? ItemsBn : Items;
}

/// <summary>data/home.yml: which parts the home page shows, in what order, and how much of each.</summary>
public sealed class HomeData
{
    /// <summary>Every part the home page can show. Each one is a case in input/_partials/_Home.cshtml; keep the two in step.</summary>
    public static readonly IReadOnlyList<string> Parts = new[] { "hello", "doors", "writing", "otherLanguage", "seriesAndNow", "resources", "projects" };

    public List<string> Show { get; set; } = new();
    public Dictionary<string, int> Latest { get; set; } = new();
    public int Series { get; set; } = 3;

    /// <summary>How many resources the home page shows (featured first, then the newest).</summary>
    public int Resources { get; set; } = 3;
    public SiteLink HireDoor { get; set; } = new();
    public SiteLink ReadDoor { get; set; } = new();
    public HomeProof Proof { get; set; } = new();

    public int LatestIn(string section) => Latest.TryGetValue(section, out int n) ? n : 5;

    /// <summary>Stops the build on a part name the home page doesn't have.</summary>
    public IReadOnlyList<string> Checked()
    {
        var unknown = Show.Except(Parts).ToList();
        return unknown.Count == 0
            ? Show
            : throw new InvalidOperationException($"data/home.yml shows {string.Join(", ", unknown)}; the parts are {string.Join(", ", Parts)}.");
    }
}
