using YamlDotNet.Serialization;
using YamlDotNet.Serialization.NamingConventions;

namespace Site;

/// <summary>
/// Typed access to the YAML files in <c>data/</c>. Razor pages, the JSON API
/// pipeline and the layouts all read from here, so each fact lives in one place.
/// Files are re-read whenever they change, which keeps <c>preview</c> mode live.
/// </summary>
public static class SiteData
{
    private static readonly IDeserializer Yaml = new DeserializerBuilder()
        .WithNamingConvention(CamelCaseNamingConvention.Instance)
        .IgnoreUnmatchedProperties()
        .Build();

    // The files that only configure the site (no free-form content) are read strictly, so a
    // misspelt key ("seperator: true") stops the build instead of being quietly ignored.
    private static readonly IDeserializer StrictYaml = new DeserializerBuilder()
        .WithNamingConvention(CamelCaseNamingConvention.Instance)
        .Build();

    private static readonly Dictionary<string, (DateTime Stamp, object Value)> Cache = new();
    private static readonly object Gate = new();

    public static string DataDirectory { get; set; } = Path.Combine(Directory.GetCurrentDirectory(), "data");

    public static Profile Profile => Load<Profile>("profile.yml");
    public static List<SkillGroup> Skills => Load<List<SkillGroup>>("skills.yml");
    public static PracticeData Practice => Load<PracticeData>("practice.yml");
    public static NowPage Now => Load<NowPage>("now.yml");
    public static Dictionary<string, List<Topic>> Topics => Load<Dictionary<string, List<Topic>>>("topics.yml");
    public static Dictionary<string, string> TagIcons => Load<Dictionary<string, string>>("icons.yml");
    public static List<SeriesInfo> Series => Load<List<SeriesInfo>>("series.yml");
    public static ThemeData Theme => Load<ThemeData>("theme.yml", strict: true);
    public static NavData Nav => Load<NavData>("nav.yml", strict: true);
    public static FooterData Footer => Load<FooterData>("footer.yml", strict: true);
    public static HomeData Home => Load<HomeData>("home.yml", strict: true);
    public static SectionsData Sections => Load<SectionsData>("sections.yml", strict: true);
    public static ProjectTypesData ProjectTypes => Load<ProjectTypesData>("project-types.yml", strict: true);
    public static CommentsData Comments => Load<CommentsData>("comments.yml", strict: true);

    public static SeriesInfo? FindSeries(string? name) =>
        name is null ? null : Series.FirstOrDefault(s => string.Equals(s.Name, name, StringComparison.OrdinalIgnoreCase));

    public static IReadOnlyList<Topic> TopicsOf(string section) =>
        Topics.TryGetValue(section, out var list) ? list : new List<Topic>();

    public static Topic? FindTopic(string section, string? key) =>
        key is null ? null : TopicsOf(section).FirstOrDefault(t => t.Key == key);

    private static T Load<T>(string file, bool strict = false) where T : new()
    {
        string path = Path.Combine(DataDirectory, file);
        if (!File.Exists(path))
        {
            return new T();
        }

        DateTime stamp = File.GetLastWriteTimeUtc(path);
        lock (Gate)
        {
            if (Cache.TryGetValue(path, out var hit) && hit.Stamp == stamp)
            {
                return (T)hit.Value;
            }

            T value;
            try
            {
                value = (strict ? StrictYaml : Yaml).Deserialize<T>(File.ReadAllText(path)) ?? new T();
            }
            catch (YamlDotNet.Core.YamlException e)
            {
                throw new InvalidOperationException($"data/{file}, line {e.Start.Line}: {(e.InnerException ?? e).Message}", e);
            }
            Cache[path] = (stamp, value);
            return value;
        }
    }
}

public sealed record ProfileLink(string Label, string Url, string Icon);

public sealed class Profile
{
    public string Name { get; set; } = "";
    public string ShortName { get; set; } = "";
    public string NameBn { get; set; } = "";

    /// <summary>Other forms of the name, for JSON-LD alternateName (profile.yml). Not shown on the site.</summary>
    public List<string> AlternateNames { get; set; } = new();

    /// <summary>
    /// The word in the header logo and on the social cards. Empty means the short name in
    /// lower case. After changing it, run tools/make-logo.py to redraw the header logo.
    /// </summary>
    public string Wordmark { get; set; } = "";

    public string Brand => string.IsNullOrWhiteSpace(Wordmark) ? ShortName.ToLowerInvariant() : Wordmark;
    public string Role { get; set; } = "";
    public string City { get; set; } = "";
    public string Country { get; set; } = "";
    public bool Available { get; set; }
    public string Email { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Github { get; set; } = "";
    public string Linkedin { get; set; } = "";

    /// <summary>A Facebook profile link. Empty leaves it off the site.</summary>
    public string Facebook { get; set; } = "";

    /// <summary>An older blog of mine (profile.yml). Empty leaves it off the site and out of sameAs.</summary>
    public string Blog { get; set; } = "";

    /// <summary>A WhatsApp number, written any way ("+880 1640-660622"). Empty leaves it off.</summary>
    public string Whatsapp { get; set; } = "";
    public string Scholar { get; set; } = "";
    public string Orcid { get; set; } = "";
    public string Huggingface { get; set; } = "";
    public string Cv { get; set; } = "";

    /// <summary>Web3Forms access key for the /work message form. Empty: the form hands the message to the visitor's email app.</summary>
    public string ContactFormKey { get; set; } = "";
    public string Photo { get; set; } = "";
    public string PhotoJpg { get; set; } = "";
    public string University { get; set; } = "";
    public string Headline { get; set; } = "";
    public string Intro { get; set; } = "";
    public string WorkSummary { get; set; } = "";
    public List<string> Stack { get; set; } = new();
    public List<string> Languages { get; set; } = new();
    public List<Stat> Stats { get; set; } = new();
    public List<string> Beyond { get; set; } = new();
    /// <summary>Sticker icons for the "Beyond the code" rows, in the same order. See <see cref="BeyondIcon"/>.</summary>
    public List<string> BeyondIcons { get; set; } = new();

    /// <summary>
    /// The sticker for "Beyond the code" row <paramref name="n"/>. An entry can be a key from
    /// data/icons.yml (wordpress), a file in input/assets/icons (git.svg), a sprite id (#i-film)
    /// or a bare sprite name (film, read as #i-film). Rows past the end get a check mark.
    /// </summary>
    public PostIcon BeyondIcon(int n)
    {
        string name = n < BeyondIcons.Count ? BeyondIcons[n].Trim() : "";
        if (name.Length == 0)
        {
            return new PostIcon("#i-check");
        }

        if (name.StartsWith('#') || name.Contains('.'))
        {
            return new PostIcon(name);
        }

        return SiteData.TagIcons.TryGetValue(name.ToLowerInvariant(), out string? icon)
            ? new PostIcon(icon)
            : new PostIcon("#i-" + name);
    }
    public List<Step> LookingFor { get; set; } = new();

    /// <summary>
    /// The research profiles that are filled in (Google Scholar, ORCID, Hugging Face), in that
    /// order. Empty ones are left out, so the footer and /work only grow as the profiles exist.
    /// ORCID takes a bare iD (0000-0002-1825-0097) or the full link.
    /// </summary>
    /// <summary>The other places to reach me, in the order the contact card shows them; empty ones are skipped.</summary>
    public IReadOnlyList<ProfileLink> SocialLinks =>
        new[]
        {
            new ProfileLink("WhatsApp", Whatsapp.Length > 0 ? "https://wa.me/" + new string(Whatsapp.Where(char.IsDigit).ToArray()) : "", "#b-whatsapp"),
            new ProfileLink(Facebook.Replace("https://", "").Replace("www.", "").TrimEnd('/'), Facebook, "#b-facebook"),
        }
        .Where(l => !string.IsNullOrWhiteSpace(l.Url))
        .ToList();

    public IReadOnlyList<ProfileLink> ResearchLinks =>
        new[]
        {
            new ProfileLink("Google Scholar", Scholar, "#b-scholar"),
            new ProfileLink("ORCID", Orcid.Length > 0 && !Orcid.StartsWith("http") ? $"https://orcid.org/{Orcid}" : Orcid, "#b-orcid"),
            new ProfileLink("Hugging Face", Huggingface, "#b-huggingface"),
        }
        .Where(l => !string.IsNullOrWhiteSpace(l.Url))
        .ToList();

    public string GithubHandle => Github.TrimEnd('/').Split('/').LastOrDefault() ?? "";

    /// <summary>Bangla text for the /bn pages (data/profile.yml, under "bn").</summary>
    public ProfileText Bn { get; set; } = new();

    /// <summary>The profile's words in one language; Bangla falls back to English field by field.</summary>
    public ProfileText In(string lang)
    {
        var en = new ProfileText
        {
            ShortName = ShortName, Role = Role, City = City, Headline = Headline, Intro = Intro,
            WorkSummary = WorkSummary, Beyond = Beyond, LookingFor = LookingFor,
        };
        if (lang != "bn")
        {
            return en;
        }

        static string Or(string a, string b) => string.IsNullOrWhiteSpace(a) ? b : a;
        return new ProfileText
        {
            ShortName = Or(Bn.ShortName, en.ShortName),
            Role = Or(Bn.Role, en.Role),
            City = Or(Bn.City, en.City),
            Headline = Or(Bn.Headline, en.Headline),
            Intro = Or(Bn.Intro, en.Intro),
            WorkSummary = Or(Bn.WorkSummary, en.WorkSummary),
            Beyond = Bn.Beyond.Count > 0 ? Bn.Beyond : en.Beyond,
            LookingFor = Bn.LookingFor.Count > 0 ? Bn.LookingFor : en.LookingFor,
        };
    }
}

public sealed class ProfileText
{
    public string ShortName { get; set; } = "";
    public string Role { get; set; } = "";
    public string City { get; set; } = "";
    public string Headline { get; set; } = "";
    public string Intro { get; set; } = "";
    public string WorkSummary { get; set; } = "";
    public List<string> Beyond { get; set; } = new();
    public List<Step> LookingFor { get; set; } = new();
}

public sealed class Stat
{
    public string Key { get; set; } = "";
    public string Value { get; set; } = "";
}

public sealed class Step
{
    public string Job { get; set; } = "";
    public string Text { get; set; } = "";
    /// <summary>Sticker icon (sprite name, no "i-"); empty gives a check mark.</summary>
    public string Icon { get; set; } = "";
}

public sealed class SkillGroup
{
    public string Name { get; set; } = "";
    public string NameBn { get; set; } = "";
    public string NameIn(string lang) => lang == "bn" && NameBn.Length > 0 ? NameBn : Name;
    public List<Skill> Items { get; set; } = new();
}

public sealed class Skill
{
    public string Name { get; set; } = "";
    public string NameBn { get; set; } = "";
    public string NameIn(string lang) => lang == "bn" && NameBn.Length > 0 ? NameBn : Name;

    /// <summary>A file in /assets/icons (e.g. "csharp.svg") or a sprite id (e.g. "#i-flask").</summary>
    public string Icon { get; set; } = "";

    /// <summary>Set for single-colour logos that should follow the text colour in dark mode.</summary>
    public bool Mono { get; set; }

    /// <summary>Part of the main stack: the tile is drawn brighter.</summary>
    public bool Core { get; set; }

    /// <summary>
    /// Where it was used, shown when the tile is hovered or focused. A project slug
    /// (input/work/&lt;slug&gt;.md) becomes a link to that project; anything else is shown as written.
    /// </summary>
    public List<string> UsedIn { get; set; } = new();

    /// <summary>Bangla for the free-text entries of UsedIn, in the same order (project slugs need none).</summary>
    public List<string> UsedInBn { get; set; } = new();
}

/// <summary>data/practice.yml: the "Practice and learning" list on /work.</summary>
public sealed class PracticeData
{
    /// <summary>False hides the list on /work.</summary>
    public bool Show { get; set; } = true;
    public List<PracticeRepo> Repos { get; set; } = new();
    public bool Visible => Show && Repos.Count > 0;
}

public sealed class PracticeRepo
{
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public string NameBn { get; set; } = "";
    public string DescriptionBn { get; set; } = "";
    public string NameIn(string lang) => lang == "bn" && NameBn.Length > 0 ? NameBn : Name;
    public string DescriptionIn(string lang) => lang == "bn" && DescriptionBn.Length > 0 ? DescriptionBn : Description;
    public string Tag { get; set; } = "";
    public string Url { get; set; } = "";
}

public sealed class NowPage
{
    public DateTime Updated { get; set; }
    public string Place { get; set; } = "";
    public List<string> Items { get; set; } = new();
    public string PlaceBn { get; set; } = "";
    public List<string> ItemsBn { get; set; } = new();
    public string PlaceIn(string lang) => lang == "bn" && PlaceBn.Length > 0 ? PlaceBn : Place;
    public List<string> ItemsIn(string lang) => lang == "bn" && ItemsBn.Count > 0 ? ItemsBn : Items;
}

/// <summary>A series' description, from data/series.yml.</summary>
public sealed class SeriesInfo
{
    public string Name { get; set; } = "";
    public string About { get; set; } = "";
    public string AboutBn { get; set; } = "";
    /// <summary>A file in input/assets/icons (postgresql.svg) or a sprite id (#d-database).</summary>
    public string Icon { get; set; } = "";
    /// <summary>An image path under input/ (/assets/series/dhaka.jpg); fills the card's spine instead of the icon.</summary>
    public string Cover { get; set; } = "";

    public string? AboutIn(string lang) =>
        (lang == "bn" && AboutBn.Length > 0 ? AboutBn : About) is { Length: > 0 } text ? text : null;
}

public sealed class Topic
{
    public string Key { get; set; } = "";
    public string Name { get; set; } = "";
    public string NameBn { get; set; } = "";
    public string Icon { get; set; } = "";
    public string About { get; set; } = "";

    public string NameIn(string lang) => lang == "bn" && NameBn.Length > 0 ? NameBn : Name;
}

/// <summary>
/// Comments under posts (data/comments.yml): giscus on GitHub Discussions.
/// The section renders only when <see cref="Ready"/> — the one-time setup in
/// that file fills in the two ids. They are public identifiers, not secrets.
/// </summary>
public sealed class CommentsData
{
    public bool Enabled { get; set; } = true;
    public string Repo { get; set; } = "";
    public string RepoId { get; set; } = "";
    public string Category { get; set; } = "Comments";
    public string CategoryId { get; set; } = "";
    public bool Reactions { get; set; } = true;

    public bool Ready => Enabled
        && !string.IsNullOrWhiteSpace(Repo)
        && !string.IsNullOrWhiteSpace(RepoId)
        && !string.IsNullOrWhiteSpace(Category)
        && !string.IsNullOrWhiteSpace(CategoryId);
}
