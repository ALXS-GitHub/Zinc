/**
 * Construit la démo publique (GitHub Pages) dans .site/ :
 *
 *   /                      accueil (page du skill pages)
 *   /app/                  démo interactive des composants d'app (Vite, demo/)
 *   /ecrit/                spécimen de l'écrit (page du skill pages)
 *   /exemples/…            un exemple par skill : document (+ PDF), présentation (+ PDF), doc-site, schémas
 *
 * Les sources (demo/ecrit/) gardent vides les blocs de style : chaque fichier est rendu ici par le script du
 * skill qui le produit (plugin/skills/<skill>/scripts/), donc toujours avec la version courante du paquet Écrit.
 * Le build échoue si un contrôle de skill relève un problème. Données fictives uniquement : la démo est publique.
 *
 *   bun run site           puis   bunx serve .site   (ou n'importe quel serveur statique)
 *
 * Il faut Python 3 et un Chrome / Chromium (variable CHROME_PATH, sinon les emplacements habituels).
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import puppeteer from "puppeteer-core";
import { build } from "vite";

const ROOT = resolve(import.meta.dir, "..");
const OUT = join(ROOT, ".site");
const WORK = join(ROOT, ".site-work");
const SRC = join(ROOT, "demo/ecrit");
const SKILLS = join(ROOT, "plugin/skills");

const chrome =
  process.env.CHROME_PATH ??
  ["/opt/google/chrome/chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "C:/Program Files/Google/Chrome/Application/chrome.exe"].find((p) => existsSync(p));
if (!chrome) {
  console.error("Aucun Chrome trouvé : définir CHROME_PATH.");
  process.exit(1);
}
const env = { ...process.env, CHROME_PATH: chrome, PYTHONDONTWRITEBYTECODE: "1" };

function run(cmd: string[], label: string) {
  console.log(`\n▸ ${label}`);
  const p = Bun.spawnSync(cmd, { cwd: ROOT, env, stdout: "pipe", stderr: "pipe" });
  const out = p.stdout.toString() + p.stderr.toString();
  console.log(out.trim().split("\n").map((l) => "  " + l).join("\n"));
  if (p.exitCode !== 0) {
    console.error(`✗ ${label} : code ${p.exitCode}`);
    process.exit(1);
  }
}

const py = (skill: string, script: string, ...args: string[]) => ["python3", join(SKILLS, skill, "scripts", script), ...args];

function git(...args: string[]) {
  return Bun.spawnSync(["git", ...args], { cwd: ROOT }).stdout.toString().trim();
}

rmSync(OUT, { recursive: true, force: true });
rmSync(WORK, { recursive: true, force: true });
mkdirSync(join(OUT, "exemples"), { recursive: true });
cpSync(SRC, WORK, { recursive: true });

/* ---- App : la démo Vite dans /app/ ------------------------------------------------ */

console.log("▸ Démo des composants d'app (Vite)");
await build({
  configFile: join(ROOT, "demo/vite.config.ts"),
  logLevel: "warn",
  build: { outDir: join(OUT, "app"), emptyOutDir: true },
});

/* ---- Exemples : chaque fichier rendu par son skill -------------------------------- */

const ex = (f: string) => join(WORK, "exemples", f);

for (const name of ["schema-architecture", "schema-process"]) {
  run(py("diagrams", "render.py", ex(`${name}.html`), "--no-png"), `Schéma ${name} (diagrams)`);
  cpSync(ex(`${name}.html`), join(OUT, "exemples", `${name}.html`));
}
// Le schéma d'architecture entre aussi dans le spécimen, en figure, comme le prévoit le skill pages.
// Le spécimen change de style : une paire claire et sombre par style d'écrit.
const ecritStyles = Object.keys(JSON.parse(readFileSync(join(ROOT, "ecrit/styles/styles.json"), "utf8")));
mkdirSync(join(OUT, "ecrit/schemas"), { recursive: true });
for (const id of ecritStyles) {
  const f = join(WORK, `schema-${id}.html`);
  cpSync(ex("schema-architecture.html"), f);
  for (const dark of [false, true])
    run(py("diagrams", "render.py", f, "--style", id, "--figure", ...(dark ? ["--dark"] : []), "-o", join(OUT, `ecrit/schemas/${id}${dark ? "-dark" : ""}.png`)), `Schéma du spécimen, ${id}${dark ? ", sombre" : ""}`);
}

// Le document, la présentation et la doc-site montrent le même schéma, au style de chacun (diagrams --pour).
for (const [target, dir] of [["document.html", "."], ["presentation.html", "."], ["doc-site/site.json", "doc-site/pages"]] as const) {
  mkdirSync(ex(`${dir}/img`), { recursive: true });
  cpSync(ex("schema-architecture.html"), ex(`${dir}/img/schema-architecture.html`));
  run(py("diagrams", "render.py", ex(`${dir}/img/schema-architecture.html`), "--pour", ex(target)), `Figure du schéma pour ${target}`);
}

run(py("documents", "render.py", ex("document.html"), "--pdf"), "Document A4 (documents)");
for (const ext of ["html", "pdf"]) cpSync(ex(`document.${ext}`), join(OUT, "exemples", `document.${ext}`));

run(py("slides", "render.py", ex("presentation.html"), "--pdf"), "Présentation (slides)");
for (const ext of ["html", "pdf"]) cpSync(ex(`presentation.${ext}`), join(OUT, "exemples", `presentation.${ext}`));

run(py("doc-site", "build.py", ex("doc-site"), "--single"), "Doc-site (doc-site)");
cpSync(ex("doc-site/dist/doc-site.html"), join(OUT, "exemples/doc-site.html"));

/* ---- Spécimen de l'écrit et accueil (skill pages) ---------------------------------- */

const specimen = join(WORK, "specimen.html");
const schemaAlt = "Schéma d’architecture de Héron : applications, serveur de synchro, base et stockage";
const pairs = ecritStyles.map((id) => `<span data-schema-style="${id}"${id === "panneau" ? "" : " hidden"}><img class="zn-jour" data-theme="light" loading="lazy" src="schemas/${id}.png" alt="${schemaAlt}"><img class="zn-nuit" data-theme="dark" loading="lazy" src="schemas/${id}-dark.png" alt="${schemaAlt}"></span>`);
writeFileSync(
  specimen,
  readFileSync(specimen, "utf8").replace(
    "<!--SCHEMA-->",
    `<figure class="zn-figure"><!--PAIRES--><figcaption class="zn-caption"><span class="zn-caption-num">Figure 1.</span>Le même schéma suit le style et le mode, produit par le skill diagrams (<a href="../exemples/schema-architecture.html">ouvrir le schéma</a>)</figcaption></figure>`,
  ),
);
run(py("pages", "render.py", specimen), "Spécimen de l'écrit (pages)");
mkdirSync(join(OUT, "ecrit"), { recursive: true });
cpSync(specimen, join(OUT, "ecrit/index.html"));

const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const plugin = JSON.parse(readFileSync(join(ROOT, "plugin/.claude-plugin/plugin.json"), "utf8"));
const ecrit = JSON.parse(readFileSync(join(ROOT, "ecrit/manifest.json"), "utf8"));
const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" }).format(new Date());
const home = join(WORK, "accueil.html");
const vars: Record<string, string> = {
  ZINC_VERSION: pkg.version,
  ECRIT_VERSION: ecrit.version,
  PLUGIN_VERSION: plugin.version,
  COMMIT: (process.env.GITHUB_SHA ?? git("rev-parse", "HEAD")).slice(0, 7),
  DATE: date,
};
writeFileSync(home, readFileSync(home, "utf8").replace(/\{\{(\w+)\}\}/g, (m, k) => vars[k] ?? m));
run(py("pages", "render.py", home), "Accueil (pages)");
cpSync(home, join(OUT, "index.html"));
// Le spécimen affiche la version du paquet Écrit.
const spec = join(OUT, "ecrit/index.html");
// Le spécimen permet de changer de style : il les embarque tous (un document, lui, n'embarque que le sien).
const styleIndex = JSON.parse(readFileSync(join(ROOT, "ecrit/styles/styles.json"), "utf8")) as Record<string, { fonts: { file: string; family: string }[] }>;
const allStyles = Object.entries(styleIndex)
  .filter(([id]) => id !== "panneau")
  .map(([id, s]) => {
    const faces = s.fonts.map((f) => `@font-face{font-family:"${f.family}";font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${readFileSync(join(ROOT, "ecrit/fonts", f.file)).toString("base64")}) format("woff2")}`);
    return `${faces.join("\n")}\n${readFileSync(join(ROOT, `ecrit/styles/${id}.css`), "utf8")}`;
  })
  .join("\n");
writeFileSync(spec, readFileSync(spec, "utf8").replace('<style id="page-custom">', () => `<style id="styles-tous">\n${allStyles}</style>\n<style id="page-custom">`).replace("<!--PAIRES-->", pairs.join("")).replace(/(<span data-version>)[^<]*/, `$1${ecrit.version}`));

/* ---- Vignettes de l'accueil -------------------------------------------------------- */

console.log("\n▸ Vignettes de l'accueil");
const server = Bun.serve({
  port: 0,
  async fetch(req) {
    let path = decodeURIComponent(new URL(req.url).pathname);
    if (path.endsWith("/")) path += "index.html";
    const file = Bun.file(join(OUT, path));
    return (await file.exists()) ? new Response(file) : new Response("introuvable", { status: 404 });
  },
});
const base = `http://localhost:${server.port}/`;
const SHOTS: Record<string, string> = {
  app: "app/",
  styles: "app/?view=styles",
  ecrit: "ecrit/#light",
  document: "exemples/document.html",
  presentation: "exemples/presentation.html",
  "doc-site": "exemples/doc-site.html#light",
  "schema-architecture": "exemples/schema-architecture.html",
  "schema-process": "exemples/schema-process.html",
};
mkdirSync(join(OUT, "shots"), { recursive: true });
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--no-sandbox"] });
let index = readFileSync(join(OUT, "index.html"), "utf8");
for (const [name, url] of Object.entries(SHOTS)) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
  await page.goto(base + url, { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 300));
  await page.screenshot({ path: join(OUT, "shots", `${name}.webp`), type: "webp", quality: 80 });
  await page.close();
  index = index.replace(`<!--SHOT:${name}-->`, `<img src="shots/${name}.webp" alt="" loading="lazy">`);
  console.log(`  ${name}`);
}
await browser.close();
server.stop(true);
writeFileSync(join(OUT, "index.html"), index);

writeFileSync(join(OUT, ".nojekyll"), "");
rmSync(WORK, { recursive: true, force: true });
console.log(`\n✓ Démo construite dans ${OUT}`);
