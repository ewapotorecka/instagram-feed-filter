// Bundles the content script and popup into dist/, and copies static files.
// Content scripts can't use ES module imports, so everything is built as IIFE.
import { build, context } from "esbuild";
import { cp, mkdir, rm } from "node:fs/promises";

const watch = process.argv.includes("--watch");

const options = {
  entryPoints: {
    content: "src/content/index.ts",
    popup: "src/popup/main.tsx",
  },
  outdir: "dist",
  bundle: true,
  format: "iife",
  target: "chrome120",
  sourcemap: watch ? "inline" : false,
  minify: !watch,
  define: {
    "process.env.NODE_ENV": JSON.stringify(watch ? "development" : "production"),
  },
  logLevel: "info",
};

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
await cp("public", "dist", { recursive: true });
await cp("src/content/content.css", "dist/content.css");
await cp("src/popup/popup.css", "dist/popup.css");

if (watch) {
  const ctx = await context(options);
  await ctx.watch();
  console.log("Watching — reload the extension in chrome://extensions after changes.");
} else {
  await build(options);
}
