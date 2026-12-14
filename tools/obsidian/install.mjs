// Copies the built plugin into the vault: <repo>/.obsidian/plugins/hasib-site/.
// Run after `npm run build`. Pass another vault folder to install it there instead.
// It also takes a copy of the site's built stylesheet (output/css/site.css), so the preview
// looks right on a phone, which has no build of its own.
import { copyFileSync, existsSync, mkdirSync } from "fs";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..");
const vault = resolve(process.argv[2] ?? repo);
const to = join(vault, ".obsidian", "plugins", "hasib-site");
mkdirSync(to, { recursive: true });
for (const f of ["main.js", "manifest.json", "styles.css"]) copyFileSync(join(here, f), join(to, f));
const css = join(repo, "output", "css", "site.css");
if (existsSync(css)) copyFileSync(css, join(to, "site.css"));
else console.warn("no output/css/site.css: build the site once (dotnet run) so the preview has the site's colours");
console.log(`installed into ${to}`);
