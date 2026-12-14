// Copies the built plugin into the vault: <repo>/.obsidian/plugins/hasib-site/.
// Run after `npm run build`. Pass another vault folder to install it there instead.
import { copyFileSync, mkdirSync } from "fs";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";

const here = dirname(fileURLToPath(import.meta.url));
const vault = resolve(process.argv[2] ?? join(here, "..", ".."));
const to = join(vault, ".obsidian", "plugins", "hasib-site");
mkdirSync(to, { recursive: true });
for (const f of ["main.js", "manifest.json", "styles.css"]) copyFileSync(join(here, f), join(to, f));
console.log(`installed into ${to}`);
