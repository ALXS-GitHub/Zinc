/**
 * Test visuel de l'écrit : chaque style d'écrit × clair et sombre × chaque support, rendu par le vrai script de son
 * skill à partir des exemples fictifs de la démo, avec contrôle du contraste du texte.
 *
 *   bun run shots:ecrit [filtre…]      ex. trame, documents-autocollant, dark
 *
 * Python 3 et Chrome requis (CHROME pour un autre navigateur). Sortie : .showcase/ecrit/.
 */
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import puppeteer from "puppeteer-core";
import { checkContrast } from "./lib/contraste";
import { DEFAULT_STYLE, ROOT, loadStyles } from "./lib/styles";

const chrome =
  process.env.CHROME ??
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => Bun.file(p).size > 0);
if (!chrome) throw new Error("Aucun navigateur trouvé : définir CHROME.");
const only = process.argv.slice(2);
const OUT = join(ROOT, ".showcase/ecrit");
mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "zinc-ecrit-"));
const EX = join(ROOT, "demo/ecrit/exemples");
const SK = join(ROOT, "plugin/skills");
const run = (...cmd: string[]) => {
  const r = Bun.spawnSync([process.platform === "win32" ? "python" : "python3", ...cmd]);
  if (r.exitCode !== 0) throw new Error(`${cmd.join(" ")}\n${r.stdout}${r.stderr}`);
};

const browser = await puppeteer.launch({ executablePath: chrome, args: process.platform === "linux" ? ["--no-sandbox"] : [] });
let failed = 0;
for (const s of loadStyles().filter((x) => x.supports.includes("ecrit"))) {
  const attrs = s.id === DEFAULT_STYLE ? "" : ` data-style="${s.id}"${s.neutral ? ` data-neutral="${s.neutral}"` : ""}`;
  const supports: Record<string, () => string> = {
    documents: () => simple("documents", join(EX, "document.html")),
    pages: () => simple("pages", join(ROOT, "demo/ecrit/specimen.html")),
    diagrams: () => {
      const f = source("diagrams", join(EX, "schema-architecture.html"));
      run(join(SK, "diagrams/scripts/sync.py"), f);
      return f;
    },
    "doc-site": () => {
      const dir = join(tmp, `${s.id}-doc-site`);
      cpSync(join(EX, "doc-site"), dir, { recursive: true });
      const site = JSON.parse(readFileSync(join(dir, "site.json"), "utf8"));
      site.options = { ...site.options, style: s.id };
      writeFileSync(join(dir, "site.json"), JSON.stringify(site));
      run(join(SK, "doc-site/scripts/build.py"), dir, "--single");
      return join(dir, "dist", readdirSync(join(dir, "dist")).find((f) => f.endsWith(".html"))!);
    },
    // Surligneur n'a pas de mise en page de slides.
    ...(s.id === "surligneur" ? {} : { slides: () => simple("slides", join(EX, "presentation.html")) }),
  };
  function source(skill: string, file: string) {
    const f = join(tmp, `${s.id}-${skill}.html`);
    writeFileSync(f, readFileSync(file, "utf8").replace(/<html\b/, `<html${attrs}`).replace(/<img\b[^>]*>/g, ""));
    return f;
  }
  function simple(skill: string, file: string) {
    const f = source(skill, file);
    run(join(SK, `${skill}/scripts/render.py`), f);
    return f;
  }
  for (const [support, make] of Object.entries(supports)) {
    const modes = ["light", "dark"].filter((m) => !only.length || only.some((o) => `${support}-${s.id}-${m}`.includes(o)));
    if (!modes.length) continue;
    const file = make();
    for (const mode of modes) {
      const name = `${support}-${s.id}-${mode}`;
      const page = await browser.newPage();
      await page.setViewport({ width: 1280, height: 900 });
      await page.goto(`file://${file}`, { waitUntil: "load" });
      await page.evaluate(async (m) => {
        document.documentElement.setAttribute("data-mode", m);
        await document.fonts.ready;
        await new Promise((r) => setTimeout(r, 300));
      }, mode);
      const issues = await checkContrast(page);
      // Le fond de la page doit vraiment suivre le mode.
      const dark = await page.evaluate(() => {
        const s = document.createElement("canvas").getContext("2d")!;
        s.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--surface").trim();
        s.fillRect(0, 0, 1, 1);
        return s.getImageData(0, 0, 1, 1).data[0]! < 128;
      });
      if (dark !== (mode === "dark")) issues.push(`--surface ne suit pas le mode ${mode}`);
      await page.screenshot({ path: join(OUT, `${name}.png`), fullPage: true });
      await page.close();
      if (issues.length) failed++;
      console.log(`${issues.length ? "ÉCART" : "ok   "} ${name}${issues.map((i) => `\n        ${i}`).join("")}`);
    }
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
