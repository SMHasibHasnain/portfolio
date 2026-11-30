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
    // Interface text (data/strings/*.yml) is read once per build; read it afresh before each one,
    // so preview picks up edits, and stop at once if the languages are out of step.
    .ConfigureEngine(engine => engine.Events.Subscribe<BeforeEngineExecution>(_ =>
    {
        Site.Lang.Reload();
        Site.Lang.Check();
    }))
    .RunAsync();
