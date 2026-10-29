import { test, expect } from "@playwright/test";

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
  // The application itself is served from this origin. Sveltia still
  // reaches three places on its own: its UI fonts from jsDelivr, a one-off
  // probe of unpkg for a newer version, and GitHub's public status feed so
  // it can warn editors during a GitHub incident. All three are passive
  // reads (a font file cannot run code; the other two are JSON the editor
  // only displays), and the editor boots without them, as this run in a
  // sandbox with no outbound access shows. Anything else off-site, above
  // all a script or stylesheet, would mean the editor had started loading
  // code from a CDN after all, which is what self-hosting is meant to
  // rule out.
  const allowed = (r: { url: string; type: string }) =>
    (r.type === "font" && r.url.startsWith("https://cdn.jsdelivr.net/fontsource/")) ||
    r.url === "https://unpkg.com/@sveltia/cms/package.json" ||
    r.url === "https://www.githubstatus.com/api/v2/status.json";
  expect(offSite.filter((r) => !allowed(r))).toEqual([]);
});

test("the editor's bundle and configuration are served from this site", async ({ request }) => {
  const script = await request.get("/admin/vendor/sveltia-cms.js");
  expect(script.status()).toBe(200);
  expect(script.headers()["content-type"]).toContain("javascript");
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
