/**
 * Construit la vitrine (artefact Design System) depuis le dépôt, dans
 * .showcase/project/ — les chemins sont ceux de l'artefact sous project/.
 *
 *   bun run build:showcase
 *
 * Tout vient du dépôt : guide (docs/), tokens.json, tokens.css généré, styles
 * des composants (bundle.css), aperçus rendus depuis les composants React,
 * moteur de thème compilé dans la planche Couleurs. L'index
 * (design-system.json) est écrit au moment de la synchro, à partir de
 * l'index publié (il porte des clés que seule la vitrine connaît).
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { previews } from "../showcase/previews";
import { buildTheme } from "../src/theme/engine";
import { APP_STYLES, DEFAULT_STYLE } from "../src/theme/style";

const ROOT = join(import.meta.dir, "..");
const OUT = join(ROOT, ".showcase/project");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");
function write(path: string, text: string) {
  const full = join(OUT, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, text);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const sha = Bun.spawnSync(["git", "rev-parse", "--short", "HEAD"], { cwd: ROOT }).stdout.toString().trim() || "local";
const dirty = Bun.spawnSync(["git", "status", "--porcelain"], { cwd: ROOT }).stdout.toString().trim() !== "";
const branch = Bun.spawnSync(["git", "rev-parse", "--abbrev-ref", "HEAD"], { cwd: ROOT }).stdout.toString().trim() || "main";
const ref = `${branch === "HEAD" ? "detache" : branch}@${sha}${dirty ? "+modifs" : ""}`;

// --- Guide ---------------------------------------------------------------------
write("README.md", read("docs/guide.md"));
write("utilisation.md", read("docs/utilisation.md"));
write("styles.md", read("docs/styles.md"));

// --- Tokens --------------------------------------------------------------------
const tokens = JSON.parse(read("tokens.json"));
tokens.meta = {
  source: "design-sync",
  repo: "ALXS-GitHub/Zinc",
  ref,
  paths: { tokens: ["tokens.json"], docs: ["docs/"], components: ["src/components/", "src/socle/", "styles/"] },
  synced: new Date().toISOString().slice(0, 10),
};
write("tokens.json", `${JSON.stringify(tokens, null, 2)}\n`);

const tokensCss = read("src/socle/tokens.css").split("\n").slice(1).join("\n");
write("tokens.css", `/* Zinc — generated from tokens.json */\n${tokensCss}`);

// --- Styles des composants ------------------------------------------------------
const FONTS =
  "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400..700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400..700&family=Outfit:wght@400..700&family=Bricolage+Grotesque:wght@400..800&family=IBM+Plex+Sans+Condensed:wght@400;500;600;700&family=Newsreader:ital,wght@0,400..800;1,400..800&family=Patrick+Hand&display=swap";
const bundleCss = [
  `@import url("${FONTS}");`,
  "/* Zinc — styles des composants, assemblés depuis src/socle/ et src/styles/",
  `   et showcase/preview.css par scripts/build-showcase.tsx, ${ref}. Ne pas modifier ici. */`,
  read("src/socle/base.css"),
  read("src/socle/components.css"),
  ...APP_STYLES.filter((s) => s.id !== DEFAULT_STYLE).map((s) => read(`src/styles/${s.id}.css`).replace(/^@import .*$/gm, "")),
  read("showcase/preview.css"),
].join("\n");
if (/<\/style/i.test(bundleCss)) throw new Error("bundle.css contient </style");
write("components/bundle.css", bundleCss);

// --- Aperçus rendus depuis les composants React ------------------------------------
function page(name: string, marker: string, body: string): string {
  return `${marker}
<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><title>${name}</title></head>
<body>
${body}
</body>
</html>
`;
}

function markerFor(p: { group: string; height: number; width?: number; subtitle?: string }): string {
  const attrs = [`group="${p.group}"`, `height=${p.height}`];
  if (p.width) attrs.push(`width=${p.width}`);
  if (p.subtitle) attrs.push(`subtitle="${p.subtitle.replace(/"/g, "&quot;")}"`);
  return `<!-- @dsCard ${attrs.join(" ")} -->`;
}

for (const [name, p] of Object.entries(previews)) {
  const html = renderToStaticMarkup(p.element);
  write(
    `components/${name}/preview.html`,
    page(name, markerFor(p), `<div class="zn-stage" data-on="${p.on ?? "panel"}">${html}</div>`),
  );
}

// --- Planche Couleurs : le moteur du dépôt, compilé -----------------------------------
const entry = join(ROOT, ".showcase/theme-entry.ts");
writeFileSync(entry, `import * as Z from "../src/theme";\n(window as unknown as { ZincTheme: typeof Z }).ZincTheme = Z;\n`);
const built = await Bun.build({ entrypoints: [entry], format: "iife", minify: true, target: "browser" });
rmSync(entry);
if (!built.success || !built.outputs[0]) throw new Error(`Compilation du moteur : ${built.logs.join("\n")}`);
const engine = await built.outputs[0].text();
if (/<\/script|<!--/i.test(engine)) throw new Error("Le moteur compilé contient </script ou <!--");
write("components/Couleurs/preview.html", read("showcase/couleurs.html").replace("/*__ENGINE__*/", engine.trim()));

// --- Couverture et planches figées ------------------------------------------------
write("components/Cover/preview.html", read("showcase/cover.html"));
for (const f of readdirSync(join(ROOT, "showcase/planches"))) {
  write(`components/${basename(f, ".html")}/preview.html`, read(`showcase/planches/${f}`));
}

// --- Le même schéma dans tous les styles (image de bun run apercus) --------------------------------
write(
  "components/EcritSchemas/preview.html",
  `<!-- @dsCard group="Écrit" width=1560 height=4133 subtitle="Un schéma se fait dans tous les styles, en clair et en sombre. Demandé seul, il est en Panneau." -->
<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><title>EcritSchemas</title><style>body{margin:0}img{display:block;width:100%}</style></head>
<body><img alt="Le même schéma d'architecture dans chaque style de Zinc" src="data:image/jpeg;base64,${readFileSync(join(ROOT, "styles/apercus/schemas.jpg")).toString("base64")}"></body>
</html>
`,
);
write("components/EcritSchemas/README.md", "Un schéma se fait dans tous les styles de Zinc, ceux d'app compris, en clair et en sombre : skill `diagrams`, `render.py --style <id>`, ou `--pour <livrable>` pour prendre le style du document qui le reçoit. Demandé seul, il est en Panneau (S1J).\n");

// --- Planches de l'annexe écrite : les vraies feuilles du paquet ecrit/ ----------------------
// Chaque source showcase/ecrit/<Nom>.html commence par <!-- @ecrit columns="…" … --> ; le corps est
// répété dans une colonne par mode, avec ecrit/theme.css et ecrit/zinc.css en ligne.
const ECRIT_FONTS =
  "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:ital,wght@0,400..800;1,400..800&family=Plus+Jakarta+Sans:wght@400..800&family=Outfit:wght@400..700&family=JetBrains+Mono:wght@400..700&family=Figtree:wght@400..900&family=Bricolage+Grotesque:wght@400..800&family=IBM+Plex+Sans+Condensed:wght@400;500;600;700&family=Newsreader:ital,wght@0,400..800;1,400..800&family=Patrick+Hand&display=swap";
const chaud = (mode: "light" | "dark") =>
  Object.entries(buildTheme({ neutral: "chaud", accent: { preset: "jaune" }, mode }))
    .filter(([k]) => !k.startsWith("accent") && !["on-accent", "focus-ring"].includes(k))
    .map(([k, v]) => `--${k}:${v}`)
    .join(";");
const COLUMNS: Record<string, { label: string; attrs: string }> = {
  zinc: { label: "Zinc · par défaut", attrs: "" },
  epure: { label: "Zinc épuré · option", attrs: 'data-tone="epure"' },
  simple: { label: "Numéro simple · option", attrs: 'data-numbering="simple"' },
  net: { label: "Net", attrs: 'data-style="net"' },
  tempere: { label: "Tempéré", attrs: 'data-style="tempere"' },
  silent: { label: "Silent", attrs: 'data-style="silent"' },
  autocollant: { label: "Autocollant", attrs: 'data-style="autocollant"' },
  trame: { label: "Trame", attrs: 'data-style="trame"' },
  atelier: { label: "Atelier", attrs: 'data-style="atelier"' },
  gazette: { label: "Gazette", attrs: 'data-style="gazette"' },
  croquis: { label: "Croquis", attrs: 'data-style="croquis"' },
  surligneur: { label: "Surligneur · annexe", attrs: `data-style="surligneur" style="${chaud("light")}"` },
  sombre: { label: "Zinc · sombre", attrs: 'data-theme="dark"' },
};
const ecritCss = `${read("ecrit/theme.css")}\n${read("ecrit/zinc.css")}\n${["net", "tempere", "silent", "autocollant", "trame", "atelier", "gazette", "croquis", "surligneur"].map((s) => read(`ecrit/styles/${s}.css`)).join("\n")}`;
if (/<\/style/i.test(ecritCss)) throw new Error("ecrit/*.css contient </style");
for (const f of readdirSync(join(ROOT, "showcase/ecrit")).filter((n) => n.endsWith(".html"))) {
  const src = read(`showcase/ecrit/${f}`);
  const head = /^<!-- @ecrit (.*?) -->\r?\n/.exec(src);
  if (!head) throw new Error(`showcase/ecrit/${f} : première ligne sans <!-- @ecrit … -->`);
  const attr = (k: string) => new RegExp(`${k}=(?:"([^"]*)"|([^"\\s]+))`).exec(head[1] ?? "")?.slice(1).find(Boolean) ?? "";
  const body = src.slice(head[0].length);
  const cols = attr("columns").split(",").map((c) => {
    const col = COLUMNS[c.trim()];
    if (!col) throw new Error(`showcase/ecrit/${f} : colonne inconnue ${c}`);
    return `<section class="ec-col" ${col.attrs}><p class="ec-label">${col.label}</p>${body}</section>`;
  });
  const name = basename(f, ".html");
  const subtitle = attr("subtitle");
  write(
    `components/${name}/preview.html`,
    `${markerFor({ group: attr("group") || "Écrit", height: Number(attr("height")) || 900, width: Number(attr("width")) || undefined, subtitle })}
<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><title>${name}</title>
<link rel="stylesheet" href="${ECRIT_FONTS}">
<style>
${ecritCss}
body { margin: 0; background: var(--bg); }
.ec-grid { display: grid; grid-template-columns: repeat(${cols.length}, minmax(0, 1fr)); }
.ec-col { padding: 22px 28px 30px; background: var(--surface); color: var(--text); border-right: 1px solid var(--border); }
.ec-label { margin: 0 0 18px; font: 600 11px/1.4 var(--font-mono); letter-spacing: .06em; text-transform: uppercase; color: var(--text-faint); }
</style></head>
<body><div class="ec-grid">${cols.join("")}</div></body>
</html>
`,
  );
  write(`components/${name}/README.md`, `${subtitle}\n\nAnnexe écrite de Zinc : voir le guide « Écrit » (ecrit.md) et le catalogue des classes.\n`);
}
// --- Planche Slides : l'exemple du skill slides, en vue d'ensemble, avec ses vraies feuilles ---------------
{
  const deck = read("plugin/skills/slides/examples/kit-demarrage.html");
  const main = /<main class="deck"[\s\S]*?<\/main>/.exec(deck)?.[0];
  if (!main) throw new Error("plugin/skills/slides/examples/kit-demarrage.html : pas de <main class=\"deck\">");
  const css = `${ecritCss}\n${read("plugin/skills/slides/assets/slides.css")}`;
  const js = read("plugin/skills/slides/assets/slides.js");
  if (/<\/style/i.test(css) || /<\/script|<!--/i.test(js)) throw new Error("slides.css ou slides.js contient </style, </script ou <!--");
  const subtitle = "La présentation 16:9 : treize mises en page, de la couverture à la fin (exemple du skill slides).";
  write(
    "components/Slides/preview.html",
    `${markerFor({ group: "Écrit", height: 1700, width: 1708, subtitle })}
<!doctype html>
<html lang="fr" data-mode="light" data-deck-view="overview">
<head><meta charset="utf-8"><title>Slides</title>
<link rel="stylesheet" href="${ECRIT_FONTS}">
<style>
${css}
</style></head>
<body>
${main}
<script>
${js}
</script>
</body>
</html>
`,
  );
  write(
    "components/Slides/README.md",
    `${subtitle}\n\nUne slide est la page d'un document à l'échelle 2 : 1920 × 1080, panneau à coins de 24 px sur le fond, rien sous 24 px, intercalaires sombres. Règles : section « Présentations » du guide de l'écrit (ecrit.md). Fabrication : skill \`slides\` du plugin zinc ; sur claude.ai, le type Slides suit ces règles.\n`,
  );
}
write("ecrit.md", read("docs/ecrit/guide.md"));
write("ecrit-catalogue.md", read("docs/ecrit/catalogue.md"));

// --- Fiches (README des cartes) ---------------------------------------------------
for (const dir of ["docs/composants", "docs/planches"]) {
  for (const f of readdirSync(join(ROOT, dir))) write(`components/${basename(f, ".md")}/README.md`, read(`${dir}/${f}`));
}

// --- Vérifications ------------------------------------------------------------------
const cards = readdirSync(join(OUT, "components"), { withFileTypes: true }).filter((d) => d.isDirectory());
const problems: string[] = [];
for (const d of cards) {
  const dir = join(OUT, "components", d.name);
  if (!existsSync(join(dir, "preview.html"))) problems.push(`${d.name} : pas d'aperçu`);
  if (d.name !== "Cover" && !existsSync(join(dir, "README.md"))) problems.push(`${d.name} : pas de fiche`);
  if (existsSync(join(dir, "preview.html"))) {
    const first = readFileSync(join(dir, "preview.html"), "utf8").split("\n")[0] ?? "";
    if (!first.startsWith("<!-- @dsCard")) problems.push(`${d.name} : ligne 1 sans marqueur @dsCard`);
  }
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

console.log(`Vitrine construite (${ref}) : ${cards.length} cartes dans .showcase/project/`);
