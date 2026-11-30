using Statiq.Common;
using Statiq.Core;

namespace Site.Pipelines;

/// <summary>
/// css/site.css and favicon.svg, built from data/theme.yml. The sources start with an underscore
/// (input/css/_site.css, input/_favicon.svg), so Statiq doesn't also copy them as they are.
/// _site.css has a marker where the colour, font and layout tokens go; theme.yml's extra CSS goes
/// at the end. The favicon's {{name}} placeholders become light-theme colours.
/// </summary>
public sealed class ThemePipeline : Pipeline
{
    public const string TokensMarker = "/* @theme-tokens: written from data/theme.yml */";

    public ThemePipeline()
    {
        ProcessModules = new ModuleList
        {
            new ExecuteConfig(Config.FromContext(context =>
            {
                ThemeData theme = SiteData.Theme;
                string input = Path.Combine(Directory.GetCurrentDirectory(), "input");

                string css = File.ReadAllText(Path.Combine(input, "css", "_site.css"));
                if (!css.Contains(TokensMarker))
                {
                    throw new InvalidOperationException($"input/css/_site.css has lost its marker line: {TokensMarker}");
                }
                css = css.Replace(TokensMarker, theme.Tokens());
                if (!string.IsNullOrWhiteSpace(theme.Css))
                {
                    css = css.TrimEnd() + "\n\n/* ---------- Extra CSS from data/theme.yml ---------- */\n" + theme.Css.Trim() + "\n";
                }

                string favicon = System.Text.RegularExpressions.Regex.Replace(
                    File.ReadAllText(Path.Combine(input, "_favicon.svg")),
                    @"\{\{([\w-]+)\}\}",
                    m => theme.LightValue(m.Groups[1].Value));

                return (object)new[]
                {
                    context.CreateDocument(new NormalizedPath("css/site.css"), context.GetContentProvider(css, MediaTypes.Css)),
                    context.CreateDocument(new NormalizedPath("favicon.svg"), context.GetContentProvider(favicon, "image/svg+xml")),
                };
            })),
        };

        OutputModules = new ModuleList { new WriteFiles() };
    }
}
