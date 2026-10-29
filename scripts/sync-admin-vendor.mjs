// Copies the Sveltia CMS build out of node_modules into public/admin/vendor
// so the admin page serves it from the site's own origin instead of a
// third-party CDN. The copy is regenerated before every build and dev
// run (see the "prebuild" and "predev" scripts in package.json) and is
// gitignored; the version that ships is the one pinned in package.json
// and package-lock.json, so upgrading the editor is an ordinary
// dependency bump reviewed like any other.
//
// Source maps are left out (24 MB, only useful for debugging the CMS
// itself), and so is the ES-module entry sveltia-cms.mjs: the page loads
// the classic-script build sveltia-cms.js, and nothing references the
// other one.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
// Resolved by path rather than require.resolve: the package's "exports"
// map exposes only its entry module, not package.json or dist/.
const packageDir = join(root, "node_modules", "@sveltia", "cms");
const source = join(packageDir, "dist");
const target = join(root, "public", "admin", "vendor");

if (!existsSync(join(source, "sveltia-cms.js"))) {
  console.error(`sync-admin-vendor: ${source} has no sveltia-cms.js; run npm install first.`);
  process.exit(1);
}
const pkg = JSON.parse(readFileSync(join(packageDir, "package.json"), "utf8"));

rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
cpSync(source, target, {
  recursive: true,
  filter: (path) => !path.endsWith(".map") && !path.endsWith(".mjs"),
});
console.log(`sync-admin-vendor: copied @sveltia/cms ${pkg.version} to public/admin/vendor`);
