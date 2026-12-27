/**
 * Plugin « zinc » : les skills d'écriture (documents, pages, doc-site, diagrams, slides) reçoivent le style Zinc · Écrit ;
 * le skill app-ui reçoit le guide et les fiches des apps (docs/).
 *
 *   bun scripts/build-plugin.ts           copie dans chaque skill le paquet ecrit/ et les outils communs
 *   bun scripts/build-plugin.ts --check   échoue si une copie est périmée ou si une mise en page a une couleur en dur
 *
 * Sources (rien n'est écrit à la main dans les copies) :
 *   ecrit/                  le paquet Écrit (bun run ecrit) : theme.css, zinc.css, fonts/, catalogue.md, guide.md
 *   scripts/skills/         outils communs aux skills : dstools.py, highlight.js (colle de Prism), ecrit.js,
 *                           vendor/prism.js
 * Copies, dans plugin/skills/<skill>/ :
 *   assets/design/          theme.css, zinc.css, fonts/, highlight.js, ecrit.js, VERSION
 *   scripts/dstools.py, references/catalogue.md, references/ecrit.md (le guide, la référence commune du style)
 * Copies, dans plugin/skills/app-ui/references/ :
 *   guide.md, utilisation.md, composants/*.md, planches/*.md (depuis docs/), catalogue.md (depuis ecrit/)
 *
 * Chaque skill garde sa propre copie : sur claude.ai, rien ne garantit qu'un skill puisse lire les fichiers d'un autre.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const SKILLS = join(ROOT, "plugin/skills");
const TOOLS = join(ROOT, "scripts/skills");
const BUNDLE = join(ROOT, "ecrit");
const check = process.argv.includes("--check");

type Want = { assets: string[]; scripts?: string[]; references?: string[] };
const CONSUMERS: Record<string, Want> = {
  documents: { assets: ["theme.css", "zinc.css", "styles", "fonts", "ecrit.js", "highlight.js"], scripts: ["dstools.py"], references: ["catalogue.md", "ecrit.md", "styles.md"] },
  pages: { assets: ["theme.css", "zinc.css", "styles", "fonts", "ecrit.js", "highlight.js"], scripts: ["dstools.py"], references: ["catalogue.md", "ecrit.md", "styles.md"] },
  "doc-site": { assets: ["theme.css", "zinc.css", "styles", "fonts", "ecrit.js", "highlight.js"], scripts: ["dstools.py"], references: ["catalogue.md", "ecrit.md", "styles.md"] },
  diagrams: { assets: ["theme.css", "schemas", "fonts"], scripts: ["dstools.py"], references: ["ecrit.md", "styles.md"] },
  slides: { assets: ["theme.css", "zinc.css", "styles", "fonts", "ecrit.js", "highlight.js"], scripts: ["dstools.py"], references: ["catalogue.md", "ecrit.md", "styles.md"] },
};
// Copies laissées par les versions précédentes, à retirer.
const OBSOLETE = ["assets/design/components.css", "assets/design/fonts/inter-latin-var.woff2", "references/components.md"];

// --- Le paquet, vérifié par son manifeste ---------------------------------------------------
const manifest = JSON.parse(readFileSync(join(BUNDLE, "manifest.json"), "utf8")) as { version: string; files: Record<string, string> };
const digest = (b: Buffer) => createHash("sha256").update(b).digest("hex").slice(0, 16);
const bundle = new Map<string, Buffer>();
for (const [rel, h] of Object.entries(manifest.files)) {
  const data = readFileSync(join(BUNDLE, rel));
  if (digest(data) !== h) throw new Error(`ecrit/${rel} : empreinte différente du manifeste. Lancer : bun run ecrit`);
  bundle.set(rel, data);
}
const version = manifest.version;
const plugin = JSON.parse(readFileSync(join(ROOT, "plugin/.claude-plugin/plugin.json"), "utf8")) as { version?: string };
if (!plugin.version) throw new Error("plugin/.claude-plugin/plugin.json : champ version absent");

// --- Les copies -----------------------------------------------------------------------------------
const head = (open: string, close: string) =>
  `${open} Zinc · Écrit ${version} — copie générée par scripts/build-plugin.ts du dépôt Zinc. NE PAS MODIFIER : changer le dépôt (tokens.json, src/, scripts/skills/), puis bun run ecrit && bun run plugin ${close}\n`;
const text = (p: string) => readFileSync(p, "utf8");
/** Dans un skill, les images sont à côté du catalogue. */
const catalogue = (md: string) => md.replace(/styles\/apercus\/(app|ecrit|schemas|reserve)\.jpg/g, "references/styles-$1.jpg");
const generated: Record<string, Buffer> = {
  "theme.css": Buffer.from(head("/*", "*/") + bundle.get("theme.css")!.toString("utf8")),
  "zinc.css": Buffer.from(head("/*", "*/") + bundle.get("zinc.css")!.toString("utf8")),
  "catalogue.md": Buffer.from(`${head("<!--", "-->")}\n${bundle.get("catalogue.md")!.toString("utf8")}`),
  "styles.md": Buffer.from(`${head("<!--", "-->")}\n${catalogue(bundle.get("styles.md")!.toString("utf8"))}`),
  "ecrit.md": Buffer.from(`${head("<!--", "-->")}\n${bundle.get("guide.md")!.toString("utf8")}`),
  "ecrit.js": Buffer.from(head("/*", "*/") + text(join(TOOLS, "ecrit.js"))),
  "highlight.js": Buffer.from(
    `${head("/*", "*/")}window.Prism=window.Prism||{};window.Prism.manual=true;\n${text(join(TOOLS, "vendor/prism.js"))}\n${text(join(TOOLS, "highlight.js"))}`,
  ),
  "dstools.py": Buffer.from(`# ${head("", "").trim()}\n${text(join(TOOLS, "dstools.py"))}`),
  VERSION: Buffer.from(`${version}\n`),
};
const fonts = [...bundle].filter(([rel]) => rel.startsWith("fonts/"));
const styles = [...bundle].filter(([rel]) => rel.startsWith("styles/"));
const schemas = [...bundle].filter(([rel]) => rel.startsWith("schemas/"));
// Les polices des styles d'app ne servent qu'aux schémas : les autres skills ne les reçoivent pas.
const fontsOf = (index: string) => new Set(Object.values(JSON.parse(bundle.get(index)!.toString("utf8")) as Record<string, { fonts: { file: string }[] }>).flatMap((s) => s.fonts.map((f) => `fonts/${f.file}`)));
const written = fontsOf("styles/styles.json");
const schemaOnly = new Set([...fontsOf("schemas/schemas.json")].filter((f) => !written.has(f)));
// Les images pour choisir un style (bun run apercus), à côté du catalogue.
const APERCUS: [string, Buffer][] = ["app", "ecrit", "schemas", "reserve"].map((n) => [`references/styles-${n}.jpg`, readFileSync(join(ROOT, `styles/apercus/${n}.jpg`))]);

// --- Le skill app-ui : le guide et les fiches des apps, depuis docs/ ------------------------------
const DOCS = join(ROOT, "docs");
const docHead = (src: string) =>
  `<!-- Copie de ${src} du dépôt Zinc, générée par scripts/build-plugin.ts. NE PAS MODIFIER : changer ${src}, puis bun run plugin -->\n\n`;
const appUi: [string, Buffer][] = [
  ["references/guide.md", Buffer.from(docHead("docs/guide.md") + text(join(DOCS, "guide.md")))],
  ["references/utilisation.md", Buffer.from(docHead("docs/utilisation.md") + text(join(DOCS, "utilisation.md")))],
  ["references/catalogue.md", generated["catalogue.md"]!],
  ["references/styles.md", generated["styles.md"]!],
  ...APERCUS,
];
for (const dir of ["composants", "planches"]) {
  for (const f of readdirSync(join(DOCS, dir)).filter((n) => n.endsWith(".md")).sort()) {
    appUi.push([`references/${dir}/${f}`, Buffer.from(docHead(`docs/${dir}/${f}`) + text(join(DOCS, dir, f)))]);
  }
}

// --- Garde-fou : les mises en page des skills ne lisent que des tokens ---------------------------
const COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/i;
const NAMED = /:\s*(?:white|black|red|blue|green|gray|grey|yellow|orange|purple)\b/i;
const errors: string[] = [];
for (const skill of Object.keys(CONSUMERS)) {
  const dir = join(SKILLS, skill, "assets");
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".css"))) {
    text(join(dir, f))
      .split("\n")
      .forEach((line, i) => {
        if (line.includes("ds-allow")) return;
        const code = line.replace(/\/\*.*?\*\//g, "").replace(/url\("data:[^"]*"\)/g, "");
        if (COLOR.test(code) || NAMED.test(code)) errors.push(`${skill}/assets/${f}:${i + 1} : couleur en dur (utiliser un token var(--…)) : ${line.trim().slice(0, 90)}`);
      });
  }
}
if (errors.length) {
  console.error(`Erreurs :\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  process.exit(1);
}

// --- Écriture ou vérification -------------------------------------------------------------------------
const stale: string[] = [];
for (const [skill, want] of Object.entries(CONSUMERS)) {
  const root = join(SKILLS, skill);
  const targets: [string, Buffer][] = [];
  for (const a of want.assets) {
    if (a === "fonts") for (const [rel, data] of fonts.filter(([r]) => skill === "diagrams" || !schemaOnly.has(r))) targets.push([join(root, "assets/design", rel), data]);
    else if (a === "styles") for (const [rel, data] of styles) targets.push([join(root, "assets/design", rel), data]);
    else if (a === "schemas") for (const [rel, data] of schemas) targets.push([join(root, "assets/design", rel), data]);
    else targets.push([join(root, "assets/design", a), generated[a]!]);
  }
  for (const s of want.scripts ?? []) targets.push([join(root, "scripts", s), generated[s]!]);
  for (const r of want.references ?? []) targets.push([join(root, "references", r), generated[r]!]);
  targets.push([join(root, "assets/design/VERSION"), generated.VERSION!]);
  for (const a of APERCUS.slice(1)) targets.push([join(root, a[0]), a[1]]);
  for (const [path, data] of targets) {
    if (existsSync(path) && readFileSync(path).equals(data)) continue;
    stale.push(path.replace(`${ROOT}\\`, "").replace(`${ROOT}/`, ""));
    if (!check) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, data);
    }
  }
  for (const rel of OBSOLETE) {
    const old = join(root, rel);
    if (!existsSync(old)) continue;
    stale.push(`${skill}/${rel} (ancienne copie)`);
    if (!check) rmSync(old);
  }
}

{
  const root = join(SKILLS, "app-ui");
  const wanted = new Set(appUi.map(([rel]) => rel));
  for (const [rel, data] of appUi) {
    const path = join(root, rel);
    if (existsSync(path) && readFileSync(path).equals(data)) continue;
    stale.push(`plugin/skills/app-ui/${rel}`);
    if (!check) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, data);
    }
  }
  // Une fiche retirée de docs/ disparaît aussi du skill.
  for (const dir of ["composants", "planches"]) {
    const d = join(root, "references", dir);
    if (!existsSync(d)) continue;
    for (const f of readdirSync(d)) {
      if (wanted.has(`references/${dir}/${f}`)) continue;
      stale.push(`plugin/skills/app-ui/references/${dir}/${f} (fiche retirée)`);
      if (!check) rmSync(join(d, f));
    }
  }
}

if (check) {
  if (stale.length) {
    console.error(`Copies du plugin périmées :\n${stale.map((s) => `  - ${s}`).join("\n")}\nLancer : bun run plugin`);
    process.exit(1);
  }
  console.log(`Plugin à jour (Zinc · Écrit ${version}, plugin ${plugin.version}).`);
} else {
  console.log(stale.length ? `Plugin : ${stale.length} copie(s) mise(s) à jour.` : "Plugin : rien à mettre à jour.");
  if (stale.length) console.log("Ensuite : relancer les rendus des exemples, monter la version de plugin/.claude-plugin/plugin.json, commiter, pousser.");
}
