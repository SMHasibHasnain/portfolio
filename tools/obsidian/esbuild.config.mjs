import esbuild from "esbuild";
import builtins from "builtin-modules";

await esbuild.build({
  entryPoints: ["src/main.ts"],
  bundle: true,
  // Obsidian provides these at run time.
  external: ["obsidian", "electron", "@codemirror/state", "@codemirror/view", "@codemirror/language", ...builtins],
  format: "cjs",
  target: "es2020",
  outfile: "main.js",
  logLevel: "info",
  minify: false,
});
