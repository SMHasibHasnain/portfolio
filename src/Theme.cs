using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using SkiaSharp;

namespace Site;

/// <summary>
/// The look of the site, from data/theme.yml: colour tokens for the light and dark theme, fonts,
/// page widths, the social cards' colours and fonts, and any extra CSS. The ThemePipeline writes the
/// tokens into css/site.css; the social cards and the favicon take their colours from here too.
/// </summary>
public sealed class ThemeData
{
    public Dictionary<string, Dictionary<string, string>> Colors { get; set; } = new();
    public ThemeFonts Fonts { get; set; } = new();
    public Dictionary<string, string> Layout { get; set; } = new();
    public ThemeSocial Social { get; set; } = new();
    public string Css { get; set; } = "";

    private Dictionary<string, string> Light => Colors.TryGetValue("light", out var c) ? c : new();
    private Dictionary<string, string> Dark => Colors.TryGetValue("dark", out var c) ? c : new();

    /// <summary>Stops the build when the light and dark themes don't name the same colours.</summary>
    public void Check()
    {
        var problems = new List<string>();
        foreach (var mode in Colors.Keys.Where(m => m is not ("light" or "dark"))) problems.Add($"colors.{mode} is not a theme (use light and dark)");
        if (Light.Count == 0) problems.Add("colors.light is empty");
        foreach (var (role, value) in Fonts.Roles.Where(r => string.IsNullOrWhiteSpace(r.Value))) problems.Add($"fonts has no {role}");
        foreach (var k in Light.Keys.Except(Dark.Keys)) problems.Add($"colors.dark has no \"{k}\"");
        foreach (var k in Dark.Keys.Except(Light.Keys)) problems.Add($"colors.light has no \"{k}\"");
        if (problems.Count > 0)
        {
            throw new InvalidOperationException("data/theme.yml: " + string.Join("; ", problems));
        }
    }

    /// <summary>The :root and dark-theme custom properties, as they open css/site.css.</summary>
    public string Tokens()
    {
        Check();
        var sb = new StringBuilder(":root {\n");
        foreach (var (k, v) in Light) sb.Append($"  --{k}: {v};\n");
        sb.Append('\n');
        foreach (var (k, v) in Fonts.Roles) sb.Append($"  --{k}: {v};\n");
        sb.Append('\n');
        foreach (var (k, v) in Layout) sb.Append($"  --{k}: {v};\n");
        sb.Append("  color-scheme: light;\n}\n\n[data-theme=\"dark\"] {\n");
        foreach (var (k, v) in Dark) sb.Append($"  --{k}: {v};\n");
        sb.Append("  color-scheme: dark;\n}");
        return sb.ToString();
    }

    public bool HasColor(string name) => Light.ContainsKey(name);

    /// <summary>A colour token as written in theme.yml, for the light or the dark theme.</summary>
    public string Value(string mode, string name) =>
        (mode == "dark" ? Dark : Light).TryGetValue(name, out var v) ? v : throw new KeyNotFoundException($"data/theme.yml has no colour \"{name}\" in colors.{mode}.");

    private static readonly Regex VarRef = new(@"^var\(--([\w-]+)\)$");

    /// <summary>A light-theme colour as plain CSS, following var(--other) to its value.</summary>
    public string LightValue(string name)
    {
        string value = Light.TryGetValue(name, out var v) ? v.Trim() : throw new KeyNotFoundException($"data/theme.yml has no colour \"{name}\" in colors.light.");
        for (int i = 0; i < 10 && VarRef.Match(value) is { Success: true } m; i++)
        {
            value = Light.TryGetValue(m.Groups[1].Value, out var next) ? next.Trim() : value;
        }
        return value;
    }

    /// <summary>A light-theme colour for drawing (social cards, favicon); it must be #rgb or #rrggbb.</summary>
    public SKColor Color(string name) => Hex(LightValue(name), name);

    public static SKColor Hex(string value, string what) =>
        value.StartsWith('#') && SKColor.TryParse(value, out var c)
            ? c
            : throw new InvalidOperationException($"data/theme.yml: \"{what}\" is {value}; the social cards and favicon need a #rrggbb colour there.");

    /// <summary>Everything the social cards draw with, so a theme change re-draws them.</summary>
    public string SocialSignature() =>
        string.Join("|", Light.Keys.Select(k => k + "=" + LightValue(k)))
        + "|" + Social.PaperLife
        + "|" + string.Join("|", Social.Fonts.Select(f => $"{f.Key}={f.Value}"));
}

public sealed class ThemeFonts
{
    public string Version { get; set; } = "v1";
    public List<string> Download { get; set; } = new();
    public string Display { get; set; } = "";
    public string Serif { get; set; } = "";
    public string Sans { get; set; } = "";
    public string Hand { get; set; } = "";
    public string Mono { get; set; } = "";
    public string BnUi { get; set; } = "";
    public Dictionary<string, List<string>> Preload { get; set; } = new();

    /// <summary>The font role tokens (--display, --bn-ui ...), in the order the stylesheet lists them.</summary>
    public IReadOnlyList<(string Key, string Value)> Roles =>
        new[] { ("display", Display), ("serif", Serif), ("sans", Sans), ("hand", Hand), ("bn-ui", BnUi), ("mono", Mono) };

    /// <summary>The files to preload on a page in this language.</summary>
    public IReadOnlyList<string> PreloadFor(string lang) =>
        Preload.TryGetValue(lang, out var files) ? files : Preload.TryGetValue("en", out var en) ? en : new List<string>();

    public string Url(string file) => $"/fonts/{Version}/{file}";

    /// <summary>
    /// The @font-face rules (input/css/fonts.css, written by tools/fetch-fonts.py), minified, for a
    /// &lt;style&gt; in every page's head: a couple of KB, and the browser finds the fonts without
    /// first waiting for another stylesheet.
    /// </summary>
    public static string FaceCss() =>
        CssMinify.Minify(File.ReadAllText(Path.Combine(Directory.GetCurrentDirectory(), "input", "css", "fonts.css")));
}

public sealed class ThemeSocial
{
    public string PaperLife { get; set; } = "";
    public Dictionary<string, SocialFont> Fonts { get; set; } = new();

    public SocialFont Font(string role) =>
        Fonts.TryGetValue(role, out var f) ? f : throw new KeyNotFoundException($"data/theme.yml has no social.fonts.{role}.");
}

public sealed class SocialFont
{
    public string File { get; set; } = "";
    public Dictionary<string, float> Axes { get; set; } = new();

    public override string ToString() => File + string.Concat(Axes.Select(a => $",{a.Key}:{a.Value.ToString(CultureInfo.InvariantCulture)}"));
}
