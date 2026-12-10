/**
 * Paquet « Écrit » : tout ce qu'un document autonome (sans build, sans JS de thème) doit embarquer
 * pour être en Zinc. Les skills `documents`, `pages`, `doc-site`, `diagrams` et `slides` le reçoivent tel quel.
 *
 *   bun scripts/build-ecrit.ts           écrit ecrit/
 *   bun scripts/build-ecrit.ts --check   échoue si ecrit/ n'est pas à jour
 *
 * ecrit/
 *   theme.css        tokens : clair par défaut ; sombre selon l'appareil ou <html data-mode="dark"> (écran
 *                    seulement : l'impression reste claire) ; bloc local data-theme="light|dark" ;
 *                    <html data-neutral="chaud"> ; <html data-accent="bleu|teal|…"> ; échelle et mesures.
 *   zinc.css         composants du cœur (classes zn-) puis l'annexe écrite (src/ecrit/ecrit.css).
 *   fonts/           Hanken Grotesk (droit, italique), JetBrains Mono, Figtree : latin, variables.
 *   catalogue.md     le catalogue exact des classes, pour l'agent qui écrit (docs/ecrit/catalogue.md).
 *   guide.md         le guide de l'écrit : thèmes, options, accent, sombre, écran étroit, règles (docs/ecrit/guide.md).
 *   manifest.json    version, empreintes.
 *
 * Tout vient du dépôt : tokens.json (par le moteur de thème), src/styles/components.css,
 * src/ecrit/ecrit.css, docs/ecrit/catalogue.md, docs/ecrit/guide.md. Rien n'est recopié à la main.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ACCENT_PRESETS, type ThemeMode, type ThemeSeed, buildTheme } from "../src/theme/engine";

const ROOT = join(import.meta.dir, "..");
const OUT = join(ROOT, "ecrit");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");
const pkg = JSON.parse(read("package.json"));
const tokens = JSON.parse(read("tokens.json"));

// --- theme.css ---------------------------------------------------------------------
const NEUTRAL_TOKENS = [
  "bg", "surface", "surface-subtle", "surface-muted", "surface-sunken", "border", "border-strong",
  "border-control", "text", "text-soft", "text-muted", "text-faint", "code-bg",
];
const ACCENT_TOKENS = [
  "accent", "accent-hover", "accent-soft", "accent-text", "on-accent", "focus-ring",
  "accent-mark", "accent-tint", "accent-line", "accent-ink",
];

function theme(mode: ThemeMode, neutral: ThemeSeed["neutral"] = "ardoise", preset = "jaune"): Record<string, string> {
  return buildTheme({ neutral, accent: { preset: preset as never }, mode }) as Record<string, string>;
}
function block(selector: string, values: Record<string, string>, only?: string[], extra: string[] = []): string {
  const keys = only ?? Object.keys(values);
  return `${selector} {\n${extra.map((l) => `  ${l}\n`).join("")}${keys.map((k) => `  --${k}: ${values[k]};`).join("\n")}\n}\n`;
}
function themedShadows(mode: ThemeMode): Record<string, string> {
  return Object.fromEntries(tokens.shadow.tokens.map((t: { name: string; value: Record<string, string> }) => [t.name, t.value[mode]]));
}
const indent = (css: string) => css.trimEnd().split("\n").map((l) => (l ? `  ${l}` : l)).join("\n");

const flat: string[] = [];
for (const fam of ["spacing", "radius", "size", "layout"]) {
  for (const t of tokens[fam].tokens) flat.push(`  --${t.name}: ${t.value};`);
}
for (const [k, stack] of Object.entries(tokens.type.families)) flat.push(`  --font-${k}: ${stack};`);
for (const g of tokens.type.groups) {
  for (const s of g.styles) {
    flat.push(`  --type-${s.name}-family: var(--font-${s.family ?? g.family});`);
    flat.push(`  --type-${s.name}-size: ${s.fontSize};`);
    flat.push(`  --type-${s.name}-line: ${s.lineHeight};`);
    flat.push(`  --type-${s.name}-weight: ${s.fontWeight};`);
    flat.push(`  --type-${s.name}-tracking: ${s.letterSpacing ?? "0"};`);
  }
}
const variantBlocks: string[] = [];
for (const [id, v] of Object.entries(tokens.variants as Record<string, { tokens?: Record<string, string> }>)) {
  if (typeof v !== "object" || !v.tokens) continue;
  const lines = Object.entries(v.tokens).map(([n, val]) => {
    const fam = /^\{(.+)\}$/.exec(val)?.[1];
    return `  --${n}: ${fam ? `var(--font-${fam})` : val};`;
  });
  for (const g of tokens.type.groups) {
    for (const s of g.styles) lines.push(`  --type-${s.name}-family: var(--font-${s.family ?? g.family});`);
  }
  variantBlocks.push(`[data-variant="${id}"] {\n${lines.join("\n")}\n}\n`);
}

const L = { ...theme("light"), ...themedShadows("light") };
const D = { ...theme("dark"), ...themedShadows("dark") };
const presets = ACCENT_PRESETS.filter((p) => p.id !== "jaune");
const neutrals = ["pur", "chaud"] as const;

const themeCss = [
  `/* Zinc · Écrit ${pkg.version} — thème des documents autonomes. Généré par scripts/build-ecrit.ts depuis tokens.json\n   et le moteur de thème. Ne pas modifier : modifier le dépôt Zinc. */`,
  "",
  "/* Clair : neutre ardoise, accent jaune. */",
  block(':root,\n[data-theme="light"]', L, undefined, ["color-scheme: light;"]),
  "/* Accents préréglés : <html data-accent=\"bleu\">. */",
  ...presets.map((p) => block(`:root[data-accent="${p.id}"]`, theme("light", "ardoise", p.id), ACCENT_TOKENS)),
  "/* Neutres : <html data-neutral=\"chaud\"> (thème Surligneur) ou \"pur\". */",
  ...neutrals.map((n) => block(`:root[data-neutral="${n}"]`, theme("light", n), NEUTRAL_TOKENS)),
  "/* Sombre, à l'écran seulement : selon l'appareil, ou forcé par <html data-mode=\"dark\">, ou un bloc data-theme=\"dark\". */",
  "@media screen and (prefers-color-scheme: dark) {",
  indent(block(':root:not([data-mode="light"])', D, undefined, ["color-scheme: dark;"])),
  ...presets.map((p) => indent(block(`:root[data-accent="${p.id}"]:not([data-mode="light"])`, theme("dark", "ardoise", p.id), ACCENT_TOKENS))),
  ...neutrals.map((n) => indent(block(`:root[data-neutral="${n}"]:not([data-mode="light"])`, theme("dark", n), NEUTRAL_TOKENS))),
  "}",
  "@media screen {",
  indent(block(':root[data-mode="dark"],\n[data-theme="dark"]', D, undefined, ["color-scheme: dark;"])),
  ...presets.map((p) => indent(block(`:root[data-accent="${p.id}"][data-mode="dark"]`, theme("dark", "ardoise", p.id), ACCENT_TOKENS))),
  ...neutrals.map((n) => indent(block(`:root[data-neutral="${n}"][data-mode="dark"]`, theme("dark", n), NEUTRAL_TOKENS))),
  "}",
  "",
  "/* Style : espacements, coins, hauteurs, mesures, polices, échelles typographiques. */",
  `:root {\n${flat.join("\n")}\n}\n`,
  ...variantBlocks,
].join("\n");

// --- zinc.css ------------------------------------------------------------------------
const zincCss = [
  `/* Zinc · Écrit ${pkg.version} — composants. Généré par scripts/build-ecrit.ts depuis src/styles/components.css\n   (cœur de Zinc) et src/ecrit/ecrit.css (annexe écrite). Ne pas modifier : modifier le dépôt Zinc. */`,
  read("src/styles/components.css"),
  read("src/ecrit/ecrit.css"),
].join("\n");

// --- Polices ---------------------------------------------------------------------------
const FONTS: [string, string][] = [
  ["@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2", "hanken-grotesk-latin-wght-normal.woff2"],
  ["@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-italic.woff2", "hanken-grotesk-latin-wght-italic.woff2"],
  ["@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2", "jetbrains-mono-latin-wght-normal.woff2"],
  ["@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2", "figtree-latin-wght-normal.woff2"],
];

// --- Sorties ------------------------------------------------------------------------------
const outputs = new Map<string, Buffer>();
outputs.set("theme.css", Buffer.from(themeCss));
outputs.set("zinc.css", Buffer.from(zincCss));
outputs.set("catalogue.md", Buffer.from(read("docs/ecrit/catalogue.md")));
outputs.set("guide.md", Buffer.from(read("docs/ecrit/guide.md")));
for (const [src, name] of FONTS) outputs.set(`fonts/${name}`, readFileSync(join(ROOT, "node_modules", src)));

// Garde-fou : l'annexe ne lit que des tokens.
const colorLiteral = /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/i;
read("src/ecrit/ecrit.css")
  .replace(/url\("data:[^"]*"\)/g, "")
  .split("\n")
  .forEach((line, i) => {
    if (colorLiteral.test(line.replace(/\/\*.*?\*\//g, ""))) throw new Error(`src/ecrit/ecrit.css:${i + 1} : couleur en dur`);
  });

const hash = (b: Buffer) => createHash("sha256").update(b).digest("hex").slice(0, 16);
const manifest = {
  name: "Zinc · Écrit",
  version: pkg.version,
  about: "Paquet des documents autonomes, généré par scripts/build-ecrit.ts. Les skills le copient tel quel.",
  files: Object.fromEntries([...outputs].map(([p, b]) => [p, hash(b)])),
};
outputs.set("manifest.json", Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`));

if (process.argv.includes("--check")) {
  const stale = [...outputs].filter(([p, b]) => !existsSync(join(OUT, p)) || !readFileSync(join(OUT, p)).equals(b)).map(([p]) => p);
  const extra = existsSync(OUT) ? readdirSync(OUT, { recursive: true }).map(String).filter((p) => p.includes(".") && !outputs.has(p.replace(/\\/g, "/"))) : [];
  if (stale.length || extra.length) {
    console.error(`ecrit/ n'est pas à jour : ${[...stale, ...extra].join(", ")}\nLancer : bun run ecrit`);
    process.exit(1);
  }
  console.log("Paquet Écrit à jour.");
} else {
  rmSync(OUT, { recursive: true, force: true });
  for (const [p, b] of outputs) {
    mkdirSync(dirname(join(OUT, p)), { recursive: true });
    writeFileSync(join(OUT, p), b);
  }
  console.log(`Paquet Écrit ${pkg.version} écrit dans ecrit/ (${outputs.size} fichiers).`);
}
