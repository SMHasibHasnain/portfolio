using System.Text;

namespace Site;

/// <summary>A writing section (tech, life ...), from data/sections.yml.</summary>
public sealed class SectionInfo
{
    public string Key { get; set; } = "";
    /// <summary>The Kind its posts get in their folder's _directory.yml (article, essay).</summary>
    public string Kind { get; set; } = "";
    /// <summary>Number its posts' h2/h3 headings (1, 1.1, 2 ...).</summary>
    public bool Numbered { get; set; }
    /// <summary>A post's sticker when neither its tags nor its topic give one.</summary>
    public string Icon { get; set; } = "";
    /// <summary>Let a post's tags pick its sticker (data/icons.yml).</summary>
    public bool TagIcons { get; set; }
    /// <summary>Stickers get a wash of the section's colour.</summary>
    public bool Tint { get; set; }
    /// <summary>On its pages, links take the section's colour instead of the pen blue.</summary>
    public bool Links { get; set; }
    /// <summary>The handwritten note on its section page takes the section's colour.</summary>
    public bool HandColor { get; set; }
    /// <summary>Its social cards use the warm paper and the red tape.</summary>
    public bool WarmCard { get; set; }
}

/// <summary>data/sections.yml.</summary>
public sealed class SectionsData
{
    public List<SectionInfo> Sections { get; set; } = new();

    public SectionInfo? Find(string? key) => Sections.FirstOrDefault(s => s.Key == key);

    public IReadOnlyList<string> Keys => Sections.Select(s => s.Key).ToList();

    public IReadOnlyList<string> Kinds => Sections.Select(s => s.Kind).Distinct().ToList();
}

/// <summary>A kind of project, from data/project-types.yml.</summary>
public sealed class ProjectType
{
    public string Key { get; set; } = "";
    public string Icon { get; set; } = "";
    /// <summary>Which of the built-in looks it wears: backend, webapp, client, tool, creative, lab or research.</summary>
    public string Look { get; set; } = "";

    public static readonly IReadOnlyList<string> Looks = new[] { "backend", "webapp", "client", "tool", "creative", "lab", "research" };

    public string LookOrKey => Look.Length > 0 ? Look : Key;

    /// <summary>The card and case-study classes: the look's, plus the type's own when it differs (for its colour).</summary>
    public string Classes(string prefix) => LookOrKey == Key ? $"{prefix}--{Key}" : $"{prefix}--{LookOrKey} {prefix}--{Key}";

    // Name and handwritten note are "ptype.<key>" and "ptype.<key>.hand" in data/strings/*.yml.
    public string Label => LabelIn("en");
    public string Hand => HandIn("en");
    public string LabelIn(string lang) => Lang.T($"ptype.{Key}", lang);
    public string HandIn(string lang) => Lang.T($"ptype.{Key}.hand", lang);
}

/// <summary>data/project-types.yml.</summary>
public sealed class ProjectTypesData
{
    public List<ProjectType> Types { get; set; } = new();
}

/// <summary>
/// The CSS that depends on data/sections.yml, data/nav.yml and data/project-types.yml, written
/// at the end of css/site.css by the ThemePipeline. Each section, tab and project type takes its
/// colour from the theme token of the same name (--tech, --project-webapp ...).
/// </summary>
public static class GeneratedStyles
{
    public static string Css(ThemeData theme)
    {
        var problems = new List<string>();
        if (SiteData.Sections.Sections.Count == 0) problems.Add("data/sections.yml lists no sections");
        foreach (var s in SiteData.Sections.Sections.Where(s => s.Kind.Length == 0)) problems.Add($"sections.yml: {s.Key} has no kind");
        if (SiteData.ProjectTypes.Types.Count == 0) problems.Add("data/project-types.yml lists no types");
        var sb = new StringBuilder("/* ---------- Written from data/sections.yml, nav.yml and project-types.yml ---------- */\n");

        foreach (var tab in SiteData.Nav.Tabs.Where(t => t.Color.Length > 0))
        {
            Need(tab.Color, $"nav.yml tab {tab.Key}");
            sb.Append($"[data-section=\"{tab.Key}\"] {{ --sc: var(--{tab.Color}); }}\n.tab--{tab.Key} {{ --tc: var(--{tab.Color}); }}\n");
        }

        foreach (var s in SiteData.Sections.Sections)
        {
            string k = s.Key;
            Need(k, $"sections.yml section {k}");
            sb.Append($".cat--{k} {{ color: var(--{k}); }}\n");
            sb.Append($".rel--{k} .sticker .i, .entry--{k} .sticker .i, .post--{k} .kicker .sticker .i, .section-page--{k} .topic-icon {{ color: var(--{k}); }}\n");
            sb.Append($".series-card--{k} {{ --sa: var(--{k}); }}\n");
            if (s.Tint) sb.Append($".rel--{k} .sticker, .entry--{k} .sticker {{ background: color-mix(in srgb, var(--{k}) 8%, var(--card)); }}\n");
            if (s.Links) sb.Append($"[data-section=\"{k}\"] {{ --pen: var(--{k}); }}\n");
            if (s.HandColor) sb.Append($".section-page--{k} .page-head .hand {{ color: var(--{k}); }}\n");
        }

        foreach (var t in SiteData.ProjectTypes.Types)
        {
            Need("project-" + t.Key, $"project-types.yml type {t.Key}");
            if (!ProjectType.Looks.Contains(t.LookOrKey)) problems.Add($"project-types.yml: {t.Key} has look \"{t.LookOrKey}\"; the looks are {string.Join(", ", ProjectType.Looks)}");
            sb.Append($".pcard--{t.Key}, .case--{t.Key} {{ --pt: var(--project-{t.Key}); }}\n");
        }

        if (problems.Count > 0)
        {
            throw new InvalidOperationException(string.Join("\n", problems));
        }
        return sb.ToString();

        void Need(string color, string who)
        {
            if (!theme.HasColor(color)) problems.Add($"{who} needs a colour \"{color}\" in data/theme.yml (light and dark)");
        }
    }
}

/// <summary>Checks, before anything renders, that every section, tab and project type has its interface text.</summary>
public static class SiteConfig
{
    /// <summary>The interface text keys each section needs, "{0}" being the section's key.</summary>
    public static readonly IReadOnlyList<string> SectionKeys = new[]
    {
        "sec.{0}", "sec.{0}.hand", "sec.{0}.lede", "latest.{0}", "latest.{0}.hand", "latest.{0}.empty",
        "all.{0}", "count.{0}", "feed.link.{0}", "feeds.{0}", "feeds.{0}.about",
    };

    public static void Check()
    {
        var needed = SiteData.Sections.Sections.SelectMany(s => SectionKeys.Select(k => string.Format(k, s.Key)))
            .Concat(SiteData.ProjectTypes.Types.SelectMany(t => new[] { $"ptype.{t.Key}", $"ptype.{t.Key}.hand" }))
            .Concat(SiteData.Nav.Tabs.Where(t => t.Label.Length > 0).Select(t => t.Label));
        var missing = needed.Where(k => !Lang.Has(k, Lang.Languages[0])).Distinct().ToList();
        if (missing.Count > 0)
        {
            throw new InvalidOperationException("Add these keys to every file in data/strings/: " + string.Join(", ", missing));
        }
    }
}

