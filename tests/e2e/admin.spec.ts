import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The admin editor at /admin/ is served as a static file from public/, so
// none of the page-level sweeps (single h1, axe, overflow) apply to it: it
// is a third-party application that paints its own UI. What this file
// asserts is the contract the site makes around it: the editor boots from
// the self-hosted bundle with the committed configuration, it offers the
// token sign-in and nothing that would need an OAuth service, and nothing
// forward-facing points at it.

test("the editor boots from the self-hosted bundle and offers token sign-in", async ({
  page,
}) => {
  const offSite: Array<{ url: string; type: string }> = [];
  page.on("request", (request) => {
    const url = request.url();
    // blob: and data: URLs are objects the page made for itself (icons,
    // thumbnails), not network fetches.
    if (/^(blob|data):/.test(url)) return;
    if (!url.startsWith("http://localhost:4321/")) offSite.push({ url, type: request.resourceType() });
  });
  await page.goto("/admin/");
  // Sveltia renders its sign-in screen once config.yml has loaded and
  // validated; a configuration error renders an error message instead,
  // and the button never appears.
  const tokenButton = page.getByRole("button", { name: /access token/i });
  await expect(tokenButton).toBeVisible({ timeout: 20_000 });
  // No OAuth sign-in button: auth_methods is [token], so an OAuth service
  // is never contacted.
  await expect(page.getByRole("button", { name: /^sign in with github$/i })).toHaveCount(0);
  // What this proves is bounded: from page load to the sign-in screen, the
  // application came from this origin and the only off-site requests were
  // three passive reads Sveltia makes on its own (its UI fonts from
  // jsDelivr, a one-off probe of unpkg for a newer version, and GitHub's
  // public status feed). The editor boots without them, as this run in a
  // sandbox with no outbound access shows. After sign-in, which no test
  // can do without a token, some features lazily import helper libraries
  // from unpkg; README.md ("Admin editor") lists them. A fourth off-site
  // request before sign-in, above all a script or stylesheet, would mean
  // the boot path had started loading code from a CDN.
  const allowed = (r: { url: string; type: string }) =>
    (r.type === "font" && r.url.startsWith("https://cdn.jsdelivr.net/fontsource/")) ||
    /^https:\/\/unpkg\.com\/@sveltia\/cms(@[^/]+)?\/package\.json$/.test(r.url) ||
    r.url === "https://www.githubstatus.com/api/v2/status.json";
  expect(offSite.filter((r) => !allowed(r))).toEqual([]);
});

test("the editor's bundle and configuration are served from this site", async ({ request }) => {
  const script = await request.get("/admin/vendor/sveltia-cms.js");
  expect(script.status()).toBe(200);
  expect(script.headers()["content-type"]).toContain("javascript");
  // The bundle loads its chunks lazily after sign-in, and if a
  // self-hosted chunk is missing it silently falls back to the same
  // release on unpkg, so a vendor-copy regression would never surface in
  // the boot test above. Every file the sync script copied must be served;
  // the list is read from disk because chunk names carry content hashes
  // that change with each release.
  const vendor = fileURLToPath(new URL("../../public/admin/vendor", import.meta.url));
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".js")) files.push(path.relative(vendor, full));
    }
  };
  walk(vendor);
  expect(files.some((f) => f.startsWith("chunks/"))).toBe(true);
  for (const file of files) {
    const res = await request.get(`/admin/vendor/${file.split(path.sep).join("/")}`);
    expect(res.status(), file).toBe(200);
    expect(res.headers()["content-type"]).toContain("javascript");
  }
  const config = await request.get("/admin/config.yml");
  expect(config.status()).toBe(200);
  expect(await config.text()).toContain("auth_methods: [token]");
});

test("the editor is not forward-facing", async ({ page, request }) => {
  await page.goto("/admin/");
  // The page's own tag plus the one Sveltia injects at boot: every robots
  // directive on the page must say noindex.
  const robots = page.locator('meta[name="robots"]');
  expect(await robots.count()).toBeGreaterThan(0);
  for (const content of await robots.evaluateAll((els) => els.map((el) => el.getAttribute("content")))) {
    expect(content).toMatch(/noindex/);
  }

  const sitemap = await request.get("/sitemap-0.xml");
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).not.toContain("/admin");

  for (const route of ["/", "/community", "/parts", "/research", "/products", "/contribute"]) {
    await page.goto(route);
    await expect(page.locator('a[href^="/admin"]')).toHaveCount(0);
  }
});
