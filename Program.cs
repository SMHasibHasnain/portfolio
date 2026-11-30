using System.Text.Encodings.Web;
using System.Text.Unicode;
using Microsoft.Extensions.DependencyInjection;
using Statiq.App;
using Statiq.Common;
using Statiq.Web;

// The whole site is built by Statiq.Web's default pipelines (content, archives,
// feeds, sitemap, assets) plus the custom ones in src/Pipelines.
// Settings live in settings.yml; site data (profile, skills, projects) in data/*.yml.
//
//   dotnet run                                  build into output/
//   dotnet run -- preview                       build, serve and watch on http://localhost:5080
//   dotnet run -- preview --setting ShowDrafts=true   same, with draft posts visible
return await Bootstrapper
    .Factory
    .CreateWeb(args)
    // Razor would otherwise write every Bangla letter as an entity (&#x9AC;). Keep the
    // text readable in the page source; HTML-special characters are still escaped.
    .ConfigureServices(services => services.AddSingleton(HtmlEncoder.Create(UnicodeRanges.All)))
    .ConfigureEngine(engine => engine.Events.Subscribe<BeforeEngineExecution>(e =>
    {
        // Interface text (data/strings/*.yml) is read once per build: read it afresh before each
        // one, and stop at once if the languages are out of step.
        Site.Lang.Reload();
        Site.Pwa.Reload();
        Site.Lang.Check();
        Site.SiteConfig.Check();

        // Preview re-renders only the pages whose own files changed. Everything in data/ feeds
        // every page, so an edit there has to throw the whole render cache away.
        var changed = e.Engine.Settings.GetList<string>(WebKeys.ChangedFiles) ?? new List<string>();
        e.Engine.Settings[Keys.ResetCache] = changed.Any(f => f.Replace('\\', '/').Contains("/data/"));
    }))
    // Every page then links a stylesheet cut to the rules it can use (src/PageCss.cs).
    .ConfigureEngine(engine => engine.Events.Subscribe<AfterEngineExecution>(e =>
        Site.PageCss.Run(e.Engine.FileSystem.OutputPath.FullPath)))
    .RunAsync();
