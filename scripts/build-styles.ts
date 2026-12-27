/**
 * styles/<id>/ → une feuille par style, prête à importer.
 *
 *   bun scripts/build-styles.ts           écrit les fichiers
 *   bun scripts/build-styles.ts --check   échoue s'ils ne sont pas à jour
 *
 * Sources : styles/<id>/style.json (identité, tokens, polices), app.css, ecrit.css (schema.css va au paquet Écrit).
 * Sorties :
 *   src/styles/<id>.css      @zinc/ui/styles/<id>.css : polices, tokens, composants, miroir shadcn, écrit
 *   src/styles/index.css     @zinc/ui/styles.css : tous les styles d'app, pour en changer en direct
 *   src/styles/catalogue.ts  la liste, pour le code (STYLES, StyleId)
 *   docs/styles.md           le catalogue, pour choisir
 *
 * Un style ne contient aucune couleur en dur : il tire tout des tokens, donc il suit n'importe quel thème.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { emit, parse, toShadcn } from "./lib/css";
import { DEFAULT_STYLE, ROOT, type Style, loadStyles, stack, styleFile } from "./lib/styles";

const tokens = JSON.parse(readFileSync(join(ROOT, "tokens.json"), "utf8"));
const styles = loadStyles();

// --- Contrôles ---------------------------------------------------------------------------------------
const known = new Set<string>();
for (const fam of ["spacing", "radius", "size", "layout"]) for (const t of tokens[fam].tokens) known.add(t.name);
for (const f of ["sans", "display", "mono"]) known.add(`font-${f}`);
for (const g of tokens.type.groups) for (const s of g.styles) for (const p of ["size", "line", "weight", "tracking"]) known.add(`type-${s.name}-${p}`);

const COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/i;
const NAMED = /:\s*(?:white|black|red|blue|green|gray|grey|yellow|orange|purple)\b/i;
for (const s of styles) {
  for (const n of Object.keys(s.tokens)) if (!known.has(n)) throw new Error(`styles/${s.id} : token inconnu ${n}`);
  for (const file of ["app.css", "ecrit.css", "schema.css"]) {
    styleFile(s.id, file)
      .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ""))
      .replace(/url\("data:[^"]*"\)/g, "")
      .split("\n")
      .forEach((line, i) => {
        // Mélanges et couleurs relatives partent d'un token : permis.
        const code = line.replace(/color-mix\(in (?:srgb|oklab|oklch),/g, "(").replace(/okl(?:ch|ab)\(from var\(--/g, "((");
        if (COLOR.test(code) || NAMED.test(code)) throw new Error(`styles/${s.id}/${file}:${i + 1} : couleur en dur (utiliser un token) : ${line.trim()}`);
      });
  }
}

// --- Une feuille par style ------------------------------------------------------------------------------
export function tokenBlock(s: Style): string {
  const lines = Object.entries(s.tokens).map(([n, v]) => {
    const id = /^\{(.+)\}$/.exec(v)?.[1];
    if (!id) return `  --${n}: ${v};`;
    const font = s.fonts?.find((f) => f.id === id);
    if (!font) throw new Error(`styles/${s.id} : police inconnue ${v}`);
    return `  --${n}: ${stack(font)};`;
  });
  // Les --type-*-family sont redéclarées pour suivre --font-* dans une zone.
  if (s.fonts?.length) for (const g of tokens.type.groups) for (const t of g.styles) lines.push(`  --type-${t.name}-family: var(--font-${t.family ?? g.family});`);
  return lines.length ? `[data-style="${s.id}"] {\n${lines.join("\n")}\n}` : "";
}

const banner = (s: Style) =>
  `/* Zinc · style « ${s.name} » — généré depuis styles/${s.id}/ par scripts/build-styles.ts. Ne pas modifier à la main.\n   ${s.summary}\n   À importer après zinc.css (et shadcn.css), puis poser data-style="${s.id}" sur <html> ou sur une zone. */`;

/** Une règle d'écrit qui vaut dans une app : que des classes zn-, pas celles d'un support (document, page, doc-site, slide). */
const inApp = (sel: string) => !sel.startsWith(":style") && [...sel.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)].every((m) => /^(zn|is)-/.test(m[1] as string)) && /\.zn-/.test(sel);

function sheet(s: Style): string {
  const app = parse(styleFile(s.id, "app.css"), `styles/${s.id}/app.css`);
  const ecrit = parse(styleFile(s.id, "ecrit.css"), `styles/${s.id}/ecrit.css`);
  const parts = [banner(s), ...(s.fonts ?? []).flatMap((f) => (f.imports ? f.imports.map((i) => `@import "${f.package}/${i}";`) : [`@import "${f.package}";`])), "", tokenBlock(s)];
  if (app.length) {
    // Les réglages du style (:style) sont hors couche, comme les tokens : une intensité peut redéfinir une hauteur.
    const vars = emit(app, s.id, "app", { map: (sel) => (sel.startsWith(":style") ? [sel] : []) });
    if (vars) parts.push(vars);
    parts.push(`@layer components {\n${emit(app, s.id, "app", { pad: "  ", map: (sel) => (sel.startsWith(":style") ? [] : [sel]) })}\n}`);
    const mirror = emit(app, s.id, "app", { pad: "  ", map: toShadcn });
    if (mirror) parts.push(`/* Les mêmes règles pour les composants shadcn (data-slot), sans effet s'il n'y en a pas. */\n@layer zinc-shadcn {\n${mirror}\n}`);
  }
  if (ecrit.length) {
    // Dans une app, seules les classes de l'annexe écrite existent : les supports (feuille A4, slides…) restent au paquet Écrit.
    const vars = emit(ecrit, s.id, "app", { map: (sel) => (sel.startsWith(":style") ? [sel] : []) });
    const only = emit(ecrit, s.id, "app", { pad: "  ", map: (sel) => (inApp(sel) ? [sel] : []) });
    parts.push(`/* Texte rédigé dans une app (@zinc/ui/ecrit.css). */\n${vars}\n@layer components {\n${only}\n}`);
  }
  return `${parts.filter((p, i) => p || i === 1).join("\n")}\n`;
}

const outputs: [string, string][] = [];
for (const s of styles) if (s.id !== DEFAULT_STYLE) outputs.push([`src/styles/${s.id}.css`, sheet(s)]);
outputs.push([
  "src/styles/index.css",
  `/* Zinc — tous les styles d'app, pour en changer en direct. Généré par scripts/build-styles.ts.\n   Une app qui n'en utilise qu'un importe plutôt @zinc/ui/styles/<id>.css. */\n${styles
    .filter((s) => s.id !== DEFAULT_STYLE && s.supports.includes("app"))
    .map((s) => `@import "./${s.id}.css";`)
    .join("\n")}\n`,
]);
const list = styles.map(({ id, name, family, supports, summary, intensities, neutral }) => ({ id, name, family, supports, summary, intensities: intensities ?? [], neutral: neutral ?? null }));
outputs.push([
  "src/styles/catalogue.ts",
  `// Zinc — généré depuis styles/ par scripts/build-styles.ts. Ne pas modifier à la main.\n\n/** Les styles de Zinc. Le premier, Panneau, est le style par défaut : il n'a pas de feuille à importer. */\nexport const STYLES = ${JSON.stringify(list, null, 2)} as const;\nexport type StyleId = (typeof STYLES)[number]["id"];\nexport const DEFAULT_STYLE: StyleId = "${DEFAULT_STYLE}";\n`,
]);

// --- Le catalogue ------------------------------------------------------------------------------------------
const FAM: Record<string, string> = {
  calme: "**Calmes** : l'interface s'efface derrière le contenu.",
  expressif: "**Expressifs** : l'interface a du caractère et se remarque.",
  annexe: "**Pour l'écrit** seulement, sur demande.",
};
const sup = (s: Style) => (s.supports.length === 2 ? "app et écrit" : s.supports[0] === "app" ? "app" : "écrit");
const cat = [
  "<!-- Généré depuis styles/ par scripts/build-styles.ts. Ne pas modifier : changer styles/<id>/, puis bun run styles -->",
  "",
  "# Les styles de Zinc",
  "",
  "Zinc est un socle : les mêmes composants, les mêmes comportements, les mêmes rôles de couleur. Un **style** en change l'allure (contours, coins, relief, police, densité) sans toucher au reste. L'accent, le neutre et le mode restent un réglage à part : tout style suit n'importe quel thème, en clair et en sombre.",
  "",
  `Le style par défaut est **${styles.find((s) => s.id === DEFAULT_STYLE)?.name}**. Images pour choisir : \`styles/apercus/app.jpg\`, \`styles/apercus/ecrit.jpg\` et \`styles/apercus/schemas.jpg\`.\n\n**Un schéma se fait dans tous les styles**, ceux d'app compris : il prend le style du document, de la page ou de l'app qui le montre. Demandé seul, il est en Panneau (S1J).`,
  "",
];
for (const fam of Object.keys(FAM)) {
  const of = styles.filter((s) => s.family === fam);
  if (!of.length) continue;
  cat.push(FAM[fam] as string, "", "| Style | `data-style` | Supports | Pour | À éviter |", "| --- | --- | --- | --- | --- |");
  for (const s of of) cat.push(`| **${s.name}** — ${s.summary} | ${s.id === DEFAULT_STYLE ? "aucun (défaut)" : `\`${s.id}\``} | ${sup(s)} | ${s.for} | ${s.avoid} |`);
  cat.push("");
  for (const s of of) for (const it of s.intensities ?? []) cat.push(`${s.name} a une intensité de plus, \`data-intensity="${it.id}"\` (${it.name}) : ${it.summary}`, "");
}
for (const s of styles) cat.push(`## ${s.name}`, "", styleFile(s.id, "fiche.md").trim(), "");
cat.push(readFileSync(join(ROOT, "styles/reserve/fiche.md"), "utf8").trim(), "");
outputs.push(["docs/styles.md", `${cat.join("\n").trim()}\n`]);

// --- Écriture ou vérification -------------------------------------------------------------------------------
if (import.meta.main) {
  const same = (p: string, text: string) => existsSync(join(ROOT, p)) && readFileSync(join(ROOT, p), "utf8") === text;
  const names = new Set(outputs.map(([p]) => p));
  const extra = existsSync(join(ROOT, "src/styles")) ? readdirSync(join(ROOT, "src/styles")).map((f) => `src/styles/${f}`).filter((f) => !names.has(f)) : [];
  if (extra.length) {
    console.error(`src/styles/ ne contient que des fichiers générés ; en trop : ${extra.join(", ")}`);
    process.exit(1);
  }
  if (process.argv.includes("--check")) {
    const stale = outputs.filter(([p, t]) => !same(p, t)).map(([p]) => p);
    if (stale.length) {
      console.error(`Styles périmés : ${stale.join(", ")}\nLancer : bun run styles`);
      process.exit(1);
    }
    console.log(`Styles à jour (${styles.length}).`);
  } else {
    for (const [p, t] of outputs) {
      if (same(p, t)) continue;
      mkdirSync(dirname(join(ROOT, p)), { recursive: true });
      writeFileSync(join(ROOT, p), t);
      console.log(`écrit ${p}`);
    }
  }
}
