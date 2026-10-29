import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

// The admin editor (public/admin/) writes entry files from the collections
// declared in public/admin/config.yml, and the build validates those files
// against the Zod schemas in src/content.config.ts. The two are maintained
// by hand, so this test holds them together: every collection the editor
// offers must point at a real content folder, and its field names must be
// exactly the schema's keys (plus `body`, which is the Markdown below the
// frontmatter rather than a frontmatter field). A field renamed in one
// place but not the other would otherwise surface only as a failed build
// after an editor had already committed the file.
//
// The schema keys are read from content.config.ts as text rather than
// imported: that module depends on Astro's `astro:content` virtual module,
// which does not exist outside an Astro build.

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const CONFIG = fs.readFileSync(path.join(ROOT, "public/admin/config.yml"), "utf8");
const CONTENT_CONFIG = fs.readFileSync(path.join(ROOT, "src/content.config.ts"), "utf8");

type Field = { name: string; widget?: string; required?: boolean; default?: unknown; options?: unknown[] };
type Collection = {
  name: string;
  folder: string;
  filter?: { field: string; pattern?: string };
  fields: Field[];
  media_folder?: string;
  create?: boolean;
};
const config = parse(CONFIG) as { backend: Record<string, unknown>; collections: Collection[]; media_folder: string };

/** Field names of each `defineCollection` block in content.config.ts, keyed by collection name. */
function schemaFields(): Map<string, string[]> {
  const out = new Map<string, string[]>();
  const blocks = CONTENT_CONFIG.matchAll(
    /const (\w+) = defineCollection\(\{[\s\S]*?schema: z\.object\(\{([\s\S]*?)\n  \}\),/g,
  );
  for (const [, name, body] of blocks) {
    // `z\b` rather than `z.`: a field whose chain wraps onto the next line
    // (`links: z` / `.array(...)`) ends its first line at `z`.
    const keys = [...body.matchAll(/^\s{4}(\w+): z\b/gm)].map((m) => m[1]);
    out.set(name, keys);
  }
  return out;
}

const schemas = schemaFields();
const byName = new Map(config.collections.map((c) => [c.name, c]));

describe("admin editor configuration", () => {
  it("signs in with a repository token only, against the deployed branch", () => {
    expect(config.backend).toMatchObject({
      name: "github",
      repo: "raidenlunari/Isentropic-Website",
      branch: "main",
      auth_methods: ["token"],
    });
  });

  it("offers every content collection and nothing else", () => {
    expect(schemas.size).toBeGreaterThan(0);
    expect([...byName.keys()].sort()).toEqual([...schemas.keys()].sort());
  });

  for (const [name, keys] of schemas) {
    it(`"${name}" points at its content folder and mirrors the schema's fields`, () => {
      const collection = byName.get(name)!;
      expect(collection.folder).toBe(`src/content/${name}`);
      expect(fs.existsSync(path.join(ROOT, collection.folder))).toBe(true);
      expect(collection.create).toBe(true);
      const names = collection.fields.map((f) => f.name);
      expect(names[names.length - 1]).toBe("body");
      expect(names.slice(0, -1).sort()).toEqual([...keys].sort());
    });

    it(`"${name}" hides the template file and shows the real entries`, () => {
      const collection = byName.get(name)!;
      expect(collection.filter?.pattern).toBeTruthy();
      const pattern = new RegExp(collection.filter!.pattern!);
      const dir = path.join(ROOT, collection.folder);
      for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
        const raw = fs.readFileSync(path.join(dir, file), "utf8");
        const value = new RegExp(`^${collection.filter!.field}:\\s*"?([^"\\n]*)"?$`, "m").exec(raw)?.[1] ?? "";
        // The pattern accepts an empty string, so an entry whose field the
        // regex above failed to find would pass vacuously; require a hit.
        expect(value, `${file}: no ${collection.filter!.field} found`).not.toBe("");
        expect(pattern.test(value), `${file}: ${collection.filter!.field}=${JSON.stringify(value)}`).toBe(
          !file.startsWith("_"),
        );
      }
    });
  }

  it("uses the schema's own choices for every select field", () => {
    const expectChoices = (collection: string, field: string, choices: string[]) => {
      const f = byName.get(collection)!.fields.find((x) => x.name === field)!;
      const values = (f.options as Array<{ value: string } | string>).map((o) =>
        typeof o === "string" ? o : o.value,
      );
      expect(values.sort()).toEqual([...choices].sort());
    };
    // TIERS and TOPICS live in src/lib/taxonomy.ts; `kind` is an inline
    // z.enum in content.config.ts. Each extraction is checked for substance
    // before use, so a regex that stops matching fails here rather than
    // letting the comparison go vacuous.
    const taxonomy = fs.readFileSync(path.join(ROOT, "src/lib/taxonomy.ts"), "utf8");
    const taxEnum = (name: string) =>
      [...(taxonomy.match(new RegExp(`${name} = \\[([^\\]]+)\\]`))?.[1].matchAll(/"(\w+)"/g) ?? [])].map(
        (m) => m[1],
      );
    const kind = [...(CONTENT_CONFIG.match(/kind: z\.enum\(\[([^\]]+)\]\)/)?.[1].matchAll(/"(\w+)"/g) ?? [])].map(
      (m) => m[1],
    );
    for (const choices of [taxEnum("TIERS"), taxEnum("TOPICS"), kind]) {
      expect(choices.length).toBeGreaterThan(1);
    }
    expectChoices("blog", "tier", taxEnum("TIERS"));
    expectChoices("blog", "topics", taxEnum("TOPICS"));
    expectChoices("products", "kind", kind);
  });

  it("writes images where the site serves them from", () => {
    expect(config.media_folder).toBe("public/images/uploads");
    expect(fs.existsSync(path.join(ROOT, config.media_folder))).toBe(true);
    expect(byName.get("board")!.media_folder).toBe("/public/images/board");
    expect(byName.get("research")!.media_folder).toBe("/public/images/research");
    for (const dir of ["public/images/board", "public/images/research"]) {
      expect(fs.existsSync(path.join(ROOT, dir))).toBe(true);
    }
  });
});
