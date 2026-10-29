# Isentropic Robotics website

A static site for Isentropic Robotics, a competitive robotics nonprofit,
built with [Astro](https://astro.build). It publishes six pages, a
blog, and a content-driven set of board members, events, research
entries, products, and volunteer roles, backed by four Netlify forms.

For editing site content — blog posts, board members, events, research,
products, and roles — see [`CONTENT-GUIDE.md`](./CONTENT-GUIDE.md). This
file is for developers working on the code itself.

## Local development

```bash
npm install
npm run dev
```

This starts the Astro dev server (default `http://localhost:4321`) with
hot reload.

## Build

```bash
npm run build
```

Outputs the static site to `dist/`. Run `npm run preview` afterward to
serve that built output locally, as a quick sanity check before deploying.

Astro caches rendered Markdown between builds in `node_modules/.astro`,
keyed on the content files themselves. Editing a **rehype plugin** in
`src/lib/` therefore does not invalidate that cache: the build succeeds
and quietly reuses the previously rendered HTML, so the plugin change
appears to have had no effect. After changing one, delete
`node_modules/.astro` (and `.astro/`) and build again.

## Typecheck

```bash
npm run typecheck
```

Runs `astro check` (Astro's own type checker, which understands `.astro`
files and content collection schemas, not just plain `.ts`).

## Tests

```bash
npm run test:unit   # Vitest, unit tests (src/lib, schemas), runs once and exits
npm run test:e2e    # Playwright, end-to-end tests against the built site
npm run test        # typecheck, then test:unit, then test:e2e
```

`npm run test:unit` runs Vitest in single-run mode. For interactive watch
mode while writing tests, use `npm run test:unit:watch` instead — `test`
and `test:unit` are both meant to exit on their own for use in scripts
and CI, so neither one watches.

`npm run test:e2e` builds the site and serves the built `dist/` output on
port 4321 before running the Playwright suite against it (see
`playwright.config.ts`). Because `reuseExistingServer` is `false`, it will
fail loudly if anything is already listening on port 4321 — close any
running `astro preview` or other server on that port first.

### Testing conventions worth knowing before "simplifying" them

A few choices in this test suite look unusual and are deliberate. Please
read this before changing them:

- **End-to-end tests run against the built (`dist/`) output, never the
  dev server, and `reuseExistingServer` is always `false`.** This was
  not the original setup — testing against the dev server once hid a
  real bug where the navigation's `aria-current="page"` attribute never
  fired in the actually-shipped HTML, because the dev server's rendered
  markup for the current route diverged from the static build's. If you
  are tempted to point `playwright.config.ts` at `astro dev` for faster
  iteration, don't — it can pass locally while shipping something
  broken.
- **Font and typography assertions measure text on a `<canvas>` element
  instead of reading `getComputedStyle(...).fontFamily`.** A computed
  style only reports the font stack the CSS *asked for* — it still says
  `"EB Garamond Variable", ...` even if that font file failed to load
  and the browser silently substituted a fallback. Rendering the same
  string in the claimed font and in a known fallback and comparing the
  measured widths (see `tests/e2e/wordmark.spec.ts` and
  `tests/e2e/article.spec.ts`) actually proves the intended font is what
  rendered.
- **Heading structure (single `h1`, no skipped levels, body headings
  starting at `h2`) is asserted directly against the DOM**, rather than
  left to axe's accessibility sweep alone. axe's `heading-order` rule
  only flags a *skipped increase* (`h2` straight to `h4`); it does not
  catch an inverted or otherwise malformed outline (for example, an
  `h4` appearing before the `h2` it should nest under). The assertions
  that cover what axe cannot are split across three files: the
  inverted-outline check — every entry body nesting strictly under its
  own `h3` entry title, for research entries, product entries, and
  volunteer roles — is in `tests/e2e/a11y.spec.ts`; the single-`h1`
  sweep over every route is in `tests/e2e/shell.spec.ts`; the article
  body's "starts at `h2`" check is in `tests/e2e/article.spec.ts`.
- **Screenshot comparison is skipped in CI (`ignoreSnapshots`), and that
  is deliberate.** Playwright names baselines per platform because font
  rasterization differs between Windows, Linux, and macOS, so the one
  committed baseline (`wordmark-chromium-win32.png`) cannot match a Linux
  runner. Comparing it in CI would only assert that CI's font stack
  matches whichever machine last regenerated the image. The wordmark
  test's real gate — the canvas glyph-width comparison against a fallback
  face — still runs everywhere, including CI. If you regenerate the
  baseline with `--update-snapshots`, open the PNG and look at it: a
  baseline refreshed without inspection approves whatever renders.
- **Element-id uniqueness has its own assertion in
  `tests/e2e/forms.spec.ts`, and every form control is checked through
  `element.labels`.** Neither is redundant with the axe sweep. axe's
  `label` rule resolves a control's label by string-matching a
  `label[for="x"]` attribute against `id="x"`; it never checks that the
  id is unique on the page, so two controls sharing an id both look
  labelled to it. The rule that would have caught the root cause,
  `duplicate-id-active`, was removed from axe-core in 4.10 (this project
  runs 4.13), and no axe configuration replaces it. `element.labels` is
  the DOM's own resolution and follows the same rules a screen reader
  does, which is why the label assertion reads it rather than the
  markup.

If you change any of these to something that looks simpler, first check
whether it can still catch the specific bug it was written to catch.

## Admin editor

`/admin/` is a content editor for board members, built on
[Sveltia CMS](https://github.com/sveltia/sveltia-cms), a Git-based CMS
that reads and writes the Markdown files under `src/content/` through the
GitHub API. There is no server side: the editor runs in the browser and
commits straight to `main`, and the usual deploy then rebuilds the site.
How to use it is in `CONTENT-GUIDE.md` ("The admin editor"); this section
is about how it is wired up.

- **Authentication is a GitHub personal access token, not OAuth.**
  `public/admin/config.yml` sets `auth_methods: [token]`, so the editor
  shows only the token sign-in and never contacts an OAuth service. That
  is deliberate: OAuth would need either Netlify's identity service or a
  separately deployed authenticator, and the site's hosting account is
  not something the editor should depend on. Each editor creates their
  own fine-grained token scoped to this one repository with Contents
  read/write permission; GitHub's own access controls decide who can
  publish. The token is kept in that person's browser only, in
  `localStorage` for the whole `isentropic.tech` origin, which has two
  consequences worth knowing: any script that runs on any page of the
  site could read it, so no third-party script (analytics, embeds)
  should be added to the public pages without weighing that; and on a
  shared machine an editor should sign out. The token allows any commit
  to any branch of the repository, and `main` has no branch protection,
  so a leaked token can change the site's code as well as its content;
  a branch ruleset on `main` is the repository-side control if a review
  gate is ever wanted.
- **The editor's application is served from this site, not a CDN.**
  `@sveltia/cms` is a pinned dependency, and the `build` and `dev`
  scripts first run `scripts/sync-admin-vendor.mjs`, which copies its
  `dist/` build into `public/admin/vendor/` (gitignored). The version of
  the application that ships is therefore the one reviewed in
  `package-lock.json`; upgrading it is
  `npm install @sveltia/cms@<version> --save-exact`. This is not a
  complete self-hosting guarantee, and the limits are these. Up to the
  sign-in screen, the editor reaches three places on its own: its UI
  fonts from jsDelivr, a single read of unpkg to learn whether a newer
  version exists (with a self-hosted bundle this only logs a console
  warning, so watch the package's releases), and GitHub's public status
  feed, to warn editors during a GitHub incident. All three are passive
  reads, and the editor works with them blocked. After sign-in, some
  features lazily `import()` helper libraries from unpkg at the versions
  pinned inside the bundle: an EXIF reader and image codecs when an
  image is uploaded, an SVG optimizer, a PDF renderer for thumbnails, a
  code highlighter for fenced code blocks, and a few others; and if one
  of its own self-hosted chunks fails to load it falls back to the same
  release on unpkg. So unpkg is a trusted code source for the admin page
  (and only for it). `tests/e2e/admin.spec.ts` checks that nothing but
  the three boot-time reads leaves the site before sign-in and that the
  self-hosted bundle and every chunk are actually served, so a broken
  copy cannot be papered over by that fallback. The vendored bundle is
  excluded from the TypeScript program in `tsconfig.json`; without that,
  `astro check` tries to parse 2.6 MB of minified JavaScript and runs
  out of memory.
- **The configuration mirrors the content schemas.** Each collection in
  `public/admin/config.yml` names the same folder and the same fields as
  its schema in `src/content.config.ts`, and
  `tests/unit/admin-config.test.ts` asserts that they match, that the
  select fields offer the schema's own choices, and that each
  collection's filter hides `_TEMPLATE.md` while showing every real
  entry. Change the schema and the config together.
- **It is not forward-facing.** Nothing links to it, its HTML carries a
  `noindex` robots tag (and `netlify.toml` sends the matching header),
  and it is absent from the sitemap because Astro's sitemap only lists
  pages it renders, while `public/admin/index.html` is served as-is.
  `tests/e2e/admin.spec.ts` checks all of that, and that the editor
  actually boots from the self-hosted bundle with the committed
  configuration and offers only the token sign-in.

The page-level sweeps (single `h1`, axe, overflow) do not run against
`/admin/`: it is a third-party application painting its own UI.

## Deployment (Netlify)

- **Build command:** `npm run build`
- **Publish directory:** `dist`

Both are also set in `netlify.toml`, checked into the repository, so a
fresh Netlify site pointed at this repository picks them up
automatically.

The production domain, `https://isentropic.tech`, is set as `site` in
`astro.config.mjs`. It is used to build the canonical URLs, RSS feed
links, and sitemap that Astro generates at build time — update it there
if the domain ever changes.

### Form submissions

The site's four forms (parts donations and parts grant requests on
`/parts`, manuscript requests on `/research`, and volunteer applications
on `/contribute`) are Netlify Forms — plain HTML forms with a
`data-netlify="true"` attribute, requiring no backend code or database
here. Submissions are collected under the **Forms** section of the
site's Netlify dashboard, and are not written anywhere in this
repository. Email notifications for new submissions are also configured
there, not in code. Sponsorship inquiries are deliberately not a form:
the Contribute page directs them to the contact address in
`src/data/site.ts`.

Netlify registers a form and its fields by parsing deployed HTML at build
time. Because the manuscript-request form is rendered once per research
entry, no single page is guaranteed to contain every field, so
`public/__forms.html` declares all four forms with every field name as a
stub that is never linked from the site. **A field name that exists on a
real form but not in that stub is silently dropped from real
submissions** — the site still builds and nothing looks wrong locally. If
you add, rename, or remove a form field, change `public/__forms.html` in
the same commit. `tests/e2e/forms.spec.ts` asserts that each rendered
form's set of field names is exactly the set the stub declares, so a
mismatch fails the suite rather than reaching production.

## Project structure

```
src/
  content/       # Markdown content collections (blog, board, events,
                  # research, products, roles) — see CONTENT-GUIDE.md
  content.config.ts  # Zod schemas for every collection above
  pages/         # Astro routes (/, /community, /parts, /research,
                  # /products, /contribute, /thanks, /blog/<slug>)
scripts/
  sync-admin-vendor.mjs  # Copies the editor build into public/admin/vendor
  components/    # Shared and per-feature Astro components
  layouts/       # Page shells (BaseLayout, ArticleLayout)
  lib/           # Framework-free helpers (sorting/filtering, dates,
                  # taxonomy, rehype plugins)
  styles/        # Global, unscoped CSS (tokens, prose)
public/          # Static files served as-is (board headshots, research
                  # figures, favicon)
  admin/         # The admin editor: index.html, config.yml, and the
                  # gitignored vendor/ copy of Sveltia CMS, written by
                  # scripts/sync-admin-vendor.mjs at the start of every
                  # build and dev run (see "Admin editor" above)
  __forms.html   # Netlify's form-detection stub — every form and every
                  # field name, kept in step with the real forms (see
                  # "Form submissions" above)
tests/
  unit/          # Vitest — pure functions in src/lib
  e2e/           # Playwright — full pages against the built site
```
