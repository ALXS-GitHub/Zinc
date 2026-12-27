/**
 * Les images qui servent à choisir un style, faites avec les vrais composants :
 *
 *   styles/apercus/app.jpg     la démo dans chaque style d'app
 *   styles/apercus/schemas.jpg un schéma dans chaque style, en clair et en sombre
 *   styles/apercus/ecrit.jpg   un document, en clair et en sombre, et une présentation dans chaque style d'écrit
 *
 *   bun run build:demo && bun run apercus     (Python 3 et Chrome requis)
 *
 * À relancer après un changement de style. Les images sont versionnées et recopiées dans les skills du plugin.
 */
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import puppeteer from "puppeteer-core";
import { preview } from "vite";
import { DEFAULT_STYLE, ROOT, loadStyles } from "./lib/styles";

const chrome =
  process.env.CHROME ??
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => Bun.file(p).size > 0);
if (!chrome) throw new Error("Aucun navigateur trouvé : définir CHROME.");
const OUT = join(ROOT, "styles/apercus");
mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "zinc-apercus-"));

const browser = await puppeteer.launch({ executablePath: chrome, args: process.platform === "linux" ? ["--no-sandbox"] : [] });
interface Tile {
  img: string;
  title: string;
  note: string;
}
async function shot(url: string, w: number, h: number, scale: number, evalFirst?: string): Promise<string> {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: scale });
  await page.goto(url, { waitUntil: "load" });
  await page.evaluate(async (js) => {
    if (js) new Function(js)();
    await document.fonts.ready;
    await new Promise((r) => setTimeout(r, 250));
  }, evalFirst ?? "");
  const b64 = await page.screenshot({ encoding: "base64" });
  await page.close();
  return `data:image/png;base64,${b64}`;
}
async function sheet(file: string, width: number, cols: number, tiles: Tile[]) {
  const page = await browser.newPage();
  await page.setViewport({ width, height: 800, deviceScaleFactor: 1 });
  // Planche neutre : ses couleurs ne sont pas celles d'une interface.
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    body{margin:0;padding:24px;background:#fff;color:#1b1e22;font:15px/1.4 system-ui,sans-serif;display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:26px 22px}
    figure{margin:0}img{display:block;width:100%;border:1px solid #ccd0d5}
    figcaption{margin-bottom:8px}b{font-size:19px}span{color:#565b62;margin-left:8px}</style>
    ${tiles.map((t) => `<figure><figcaption><b>${t.title}</b><span>${t.note}</span></figcaption><img src="${t.img}"></figure>`).join("")}`);
  await page.screenshot({ path: join(OUT, file), type: "jpeg", quality: 84, fullPage: true });
  await page.close();
  console.log(`écrit styles/apercus/${file}`);
}

const styles = loadStyles();
/* ---- Apps ---- */
const server = await preview({ configFile: join(ROOT, "demo/vite.config.ts"), preview: { port: 4187, open: false }, logLevel: "silent" });
const base = server.resolvedUrls?.local[0] ?? "http://localhost:4187/";
const app: Tile[] = [];
for (const s of styles.filter((x) => x.supports.includes("app"))) {
  const looks = [{ q: "", title: s.name }, ...(s.intensities ?? []).map((i) => ({ q: `&intensite=${i.id}`, title: `${s.name}, ${i.name.toLowerCase()}` }))];
  for (const l of looks) app.push({ img: await shot(`${base}?style=${s.id}${l.q}&mode=light`, 1060, 700, 1), title: l.title, note: s.id === DEFAULT_STYLE ? "par défaut" : `data-style="${s.id}"` });
  if (s.family === "expressif") app.push({ img: await shot(`${base}?style=${s.id}&mode=dark`, 1060, 700, 1), title: `${s.name}, en sombre`, note: "" });
}
await server.close();
await sheet("app.jpg", 1800, 3, app);

/* ---- Écrit : les exemples fictifs de la démo, rendus par les vrais scripts des skills ---- */
const run = (...cmd: string[]) => {
  const r = Bun.spawnSync([process.platform === "win32" ? "python" : "python3", ...cmd]);
  if (r.exitCode !== 0) throw new Error(`${cmd.join(" ")}\n${r.stdout}${r.stderr}`);
};
const ecrit: Tile[] = [];
for (const s of styles.filter((x) => x.supports.includes("ecrit"))) {
  const attrs = s.id === DEFAULT_STYLE ? "" : ` data-style="${s.id}"${s.neutral ? ` data-neutral="${s.neutral}"` : ""}`;
  const pour = join(tmp, `${s.id}-pour.html`);
  mkdirSync(join(tmp, "img"), { recursive: true });
  writeFileSync(pour, `<html${attrs}>`);
  writeFileSync(join(tmp, "img/schema-architecture.html"), readFileSync(join(ROOT, "demo/ecrit/exemples/schema-architecture.html"), "utf8"));
  run(join(ROOT, "plugin/skills/diagrams/scripts/render.py"), join(tmp, "img/schema-architecture.html"), "--pour", pour);
  const render = (skill: string, source: string) => {
    const file = join(tmp, `${s.id}-${skill}.html`);
    writeFileSync(file, readFileSync(join(ROOT, "demo/ecrit/exemples", source), "utf8").replace(/<html\b/, `<html${attrs}`));
    run(join(ROOT, `plugin/skills/${skill}/scripts/render.py`), file);
    return `file://${file}`;
  };
  const doc = render("documents", "document.html");
  const note = s.id === DEFAULT_STYLE ? "par défaut" : `data-style="${s.id}"`;
  ecrit.push({ img: await shot(doc, 860, 640, 1, "window.scrollTo(0, 250)"), title: s.name, note });
  ecrit.push({ img: await shot(doc, 860, 640, 1, "const h=document.querySelectorAll('.zn-prose h2')[1]; window.scrollTo(0, h.getBoundingClientRect().top + scrollY - 60)"), title: `${s.name}, dans le texte`, note: "" });
  ecrit.push({ img: await shot(doc, 860, 640, 1, "document.documentElement.dataset.mode='dark'; const h=document.querySelectorAll('.zn-prose h2')[1]; window.scrollTo(0, h.getBoundingClientRect().top + scrollY - 60)"), title: `${s.name}, en sombre`, note: "" });
  const deck = render("slides", "presentation.html");
  ecrit.push({ img: await shot(`${deck}`, 860, 640, 1, "document.documentElement.dataset.deckView = 'overview'"), title: `${s.name}, présentation`, note: "" });
}
await sheet("ecrit.jpg", 2000, 4, ecrit);
/* ---- Schémas : le même, dans tous les styles ---- */
const schemas: Tile[] = [];
for (const s of styles) {
  const file = join(tmp, `${s.id}-schema.html`);
  for (const dark of [false, true]) {
    writeFileSync(file, readFileSync(join(ROOT, "demo/ecrit/exemples/schema-architecture.html"), "utf8"));
    const out = join(tmp, `${s.id}-schema${dark ? "-dark" : ""}.png`);
    run(join(ROOT, "plugin/skills/diagrams/scripts/render.py"), file, "--style", s.id, "--scale", "1", "-o", out, ...(dark ? ["--dark"] : []));
    schemas.push({ img: `data:image/png;base64,${readFileSync(out).toString("base64")}`, title: dark ? `${s.name}, en sombre` : s.name, note: dark ? "" : s.id === DEFAULT_STYLE ? "par défaut" : `data-style="${s.id}"` });
  }
}
await sheet("schemas.jpg", 1560, 2, schemas);
await browser.close();
process.exit(0);
