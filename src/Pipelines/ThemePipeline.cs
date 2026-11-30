using System.Text;
using Statiq.Common;
using Statiq.Core;

namespace Site.Pipelines;

/// <summary>
/// css/site.css and favicon.svg, built from data/theme.yml. The sources start with an underscore
/// (input/css/_site.css, input/_favicon.svg), so Statiq doesn't also copy them as they are.
/// _site.css has a marker where the colour, font and layout tokens go, and one near its end for
/// the section, tab and project type colours (GeneratedStyles); theme.yml's extra CSS goes last. The favicon's {{name}} placeholders become light-theme colours.
/// </summary>
public sealed class ThemePipeline : Pipeline
{
    public const string TokensMarker = "/* @theme-tokens: written from data/theme.yml */";
    public const string StylesMarker = "/* @generated-styles */";

    public ThemePipeline()
    {
        ProcessModules = new ModuleList
        {
            new ExecuteConfig(Config.FromContext(context =>
            {
                ThemeData theme = SiteData.Theme;
                string input = Path.Combine(Directory.GetCurrentDirectory(), "input");

                CheckNameFont(Path.Combine(input, "css", "fonts.css"));

                string css = File.ReadAllText(Path.Combine(input, "css", "_site.css"));
                if (!css.Contains(TokensMarker))
                {
                    throw new InvalidOperationException($"input/css/_site.css has lost its marker line: {TokensMarker}");
                }
                css = css.Replace(TokensMarker, theme.Tokens());
                if (!css.Contains(StylesMarker))
                {
                    throw new InvalidOperationException($"input/css/_site.css has lost its marker line: {StylesMarker}");
                }
                css = css.Replace(StylesMarker, GeneratedStyles.Css(theme));
                if (!string.IsNullOrWhiteSpace(theme.Css))
                {
                    css = css.TrimEnd() + "\n\n/* ---------- Extra CSS from data/theme.yml ---------- */\n" + theme.Css.Trim() + "\n";
                }

                string favicon = Favicon(theme);

                return (object)new[]
                {
                    context.CreateDocument(new NormalizedPath("css/site.css"), context.GetContentProvider(CssMinify.Minify(css), MediaTypes.Css)),
                    context.CreateDocument(new NormalizedPath("favicon.svg"), context.GetContentProvider(favicon, "image/svg+xml")),
                };
            })),
        };

        OutputModules = new ModuleList { new WriteFiles() };
    }

    /// <summary>input/_favicon.svg with its {{name}} placeholders filled in with light-theme colours.</summary>
    public static string Favicon(ThemeData theme) =>
        System.Text.RegularExpressions.Regex.Replace(
            File.ReadAllText(Path.Combine(Directory.GetCurrentDirectory(), "input", "_favicon.svg")),
            @"\{\{([\w-]+)\}\}",
            m => theme.LightValue(m.Groups[1].Value));

    /// <summary>
    /// The greeting's name is set in "Display Name" alone, and the name under the photo on Bangla
    /// pages in "Hand Name" alone (no fallback font, so the browser never downloads a whole font
    /// as a stand-in): cuts with just the letters of those names, made by tools/fetch-fonts.py.
    /// Stops the build when a name has a letter its cut lacks, which happens when a name changes
    /// and the script hasn't run since.
    /// </summary>
    private static void CheckNameFont(string fontsCss)
    {
        string css = File.ReadAllText(fontsCss);
        Profile me = SiteData.Profile;
        CheckCut(css, "Display Name", "The home page greeting", me.ShortName, me.In("bn").ShortName);
        CheckCut(css, "Hand Name", "The name under the photo on Bangla pages", me.Name);
    }

    private static void CheckCut(string css, string family, string what, params string[] names)
    {
        var covered = new HashSet<int>();
        foreach (System.Text.RegularExpressions.Match face in System.Text.RegularExpressions.Regex.Matches(
            css, $@"font-family: '{family}';[^}}]*?unicode-range: ([^;]+);"))
        {
            foreach (string part in face.Groups[1].Value.Split(',', StringSplitOptions.TrimEntries))
            {
                string[] ends = part[2..].Split('-');
                int from = Convert.ToInt32(ends[0], 16), to = Convert.ToInt32(ends[^1], 16);
                for (int c = from; c <= to; c++) covered.Add(c);
            }
        }
        foreach (string name in names)
        {
            var missing = name.EnumerateRunes().Where(r => !Rune.IsWhiteSpace(r) && !covered.Contains(r.Value)).Select(r => r.ToString()).Distinct().ToList();
            if (missing.Count > 0)
            {
                throw new InvalidOperationException(
                    $"{what} uses the font \"{family}\", which has no {string.Join(" ", missing)} for \"{name}\". Run: python3 tools/fetch-fonts.py");
            }
        }
    }
}
