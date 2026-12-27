/**
 * Test visuel : captures de la démo dans les deux modes et tous les styles,
 * plus des états interactifs (menu et liste ouverts, focus clavier), avec le
 * Chrome ou l'Edge installé (puppeteer-core, aucun navigateur téléchargé).
 *
 *   bun run build:demo && bun run shots
 *
 * Variable CHROME pour un autre navigateur. Chaque capture part d'un profil
 * vierge : le mode et le style viennent de l'URL. Sortie : .showcase/shots/.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import puppeteer, { type Page } from "puppeteer-core";
import { preview } from "vite";
import { APP_STYLES } from "../src/theme/style";

const out = join(import.meta.dir, "../.showcase/shots");
/** `bun run shots apercu-trame` : seulement les captures dont le nom contient l'un des mots donnés. */
const only = process.argv.slice(2);
const executablePath =
  process.env.CHROME ??
  [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].find((p) => Bun.file(p).size > 0);

if (!executablePath) {
  console.error("Aucun navigateur trouvé : définir CHROME.");
  process.exit(1);
}

type Step = (page: Page) => Promise<void>;
interface Shot {
  name: string;
  query: string;
  height?: number;
  step?: Step;
  /** Vérification dans la page : renvoie la liste des écarts (vide = ok). */
  check?: (page: Page) => Promise<string[]>;
}

/**
 * Mesures attendues des composants shadcn (repérés par data-slot) : celles de
 * Zinc. Chaque règle : sélecteur shadcn, mesure, référence — un token
 * (`control-md`) ou, quand la valeur dépend de la variante, le composant Zinc
 * équivalent posé dans la même page (`.zn-tabs-list`).
 */
const BUTTON = ':is([data-slot="button"], [data-slot$="-trigger"][data-variant][data-size]:not([data-slot="select-trigger"]))';
const SHADCN_METRICS: [selector: string, prop: "height" | "width" | "borderRadius", ref: string][] = [
  [`${BUTTON}[data-size="default"]`, "height", "control-md"],
  [`${BUTTON}[data-size="sm"]`, "height", "control-sm"],
  [`${BUTTON}[data-size="lg"]`, "height", "control-lg"],
  [`${BUTTON}[data-size="icon"]`, "width", "control-md"],
  [BUTTON, "borderRadius", ".zn-btn"],
  ['[data-slot="dropdown-menu-trigger"][data-size="default"]', "height", "control-md"],
  ['[data-slot="input"]', "height", "control-md"],
  ['[data-slot="input"]', "borderRadius", ".zn-input"],
  ['[data-slot="select-trigger"]', "height", "control-md"],
  ['[data-slot="tabs-list"]', "height", ".zn-tabs-list"],
  ['[data-slot="tabs-list"]', "borderRadius", ".zn-tabs-list"],
  ['[data-slot="checkbox"]', "height", "checkbox-size"],
  ['[data-slot="switch"]', "width", "switch-width"],
  ['[data-slot="switch"]', "height", "switch-height"],
  ['[data-slot="badge"]', "height", "tag-height"],
  ['[data-slot="card"]', "borderRadius", ".zn-card"],
];

async function checkShadcnMetrics(page: Page): Promise<string[]> {
  return page.evaluate((rules) => {
    const root = getComputedStyle(document.documentElement);
    const measure = (el: HTMLElement, prop: string) => {
      const r = el.getBoundingClientRect();
      return prop === "borderRadius" ? Number.parseFloat(getComputedStyle(el).borderTopLeftRadius) : prop === "height" ? r.height : r.width;
    };
    const out: string[] = [];
    for (const [sel, prop, ref] of rules) {
      const zinc = ref.startsWith(".") ? document.querySelector<HTMLElement>(ref) : null;
      if (ref.startsWith(".") && !zinc) out.push(`${ref} : référence Zinc absente`);
      const want = zinc ? measure(zinc, prop) : Number.parseFloat(root.getPropertyValue(`--${ref}`));
      const els = [...document.querySelectorAll<HTMLElement>(sel)];
      if (!els.length) out.push(`${sel} : aucun élément`);
      for (const el of els) {
        const got = measure(el, prop);
        if (Math.abs(got - want) > 0.5) out.push(`${sel} ${prop} = ${got}px, attendu ${ref} = ${want}px`);
      }
    }
    return out;
  }, SHADCN_METRICS);
}

/**
 * Contraste réel de chaque texte affiché, sur le fond qu'il a derrière lui (aplats et transparences composés ; un
 * dégradé ou une image ne se mesure pas, on garde l'aplat en dessous). Seuil 4,5:1. C'est le filet des styles, qui
 * recombinent les tokens autrement que Panneau.
 */
async function checkContrast(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
    const rgba = (c: string): number[] => {
      cv.clearRect(0, 0, 1, 1);
      cv.fillStyle = "#000";
      cv.fillStyle = c;
      cv.fillRect(0, 0, 1, 1);
      const d = cv.getImageData(0, 0, 1, 1).data;
      return [d[0] as number, d[1] as number, d[2] as number, (d[3] as number) / 255];
    };
    const lum = (c: number[]) => {
      const f = (x: number) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(c[0] as number) + 0.7152 * f(c[1] as number) + 0.0722 * f(c[2] as number);
    };
    const over = (top: number[], under: number[]) => [0, 1, 2].map((i) => (top[i] as number) * (top[3] as number) + (under[i] as number) * (1 - (top[3] as number)));
    const ground = (el: Element | null): number[] => {
      if (!el) return [255, 255, 255];
      const bg = rgba(getComputedStyle(el).backgroundColor);
      // Trame : l'aplat du bouton est posé par ::before, sous le texte.
      const before = getComputedStyle(el, "::before");
      const plate = el.matches("button, a.zn-btn") && before.content !== "none" && before.position === "absolute" && before.zIndex === "-1" ? rgba(before.backgroundColor) : null;
      if (plate && (plate[3] as number) > 0.99) return plate;
      return (bg[3] as number) > 0.99 ? bg : over(bg, ground(el.parentElement));
    };
    const out = new Set<string>();
    for (const el of document.querySelectorAll<HTMLElement>("body *")) {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())) continue;
      if (el.closest("[disabled], [data-disabled], script, style") || !el.getClientRects().length) continue;
      const g = ground(el);
      const c = rgba(getComputedStyle(el).color);
      const [a, b] = [lum(over(c, g)), lum(g)];
      const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (r < 4.5) out.add(`contraste ${r.toFixed(2)} : « ${el.textContent?.trim().slice(0, 24)} » (${el.className || el.tagName})`);
    }
    return [...out];
  });
}

/** Tous les styles d'app et leurs intensités : [nom du fichier, paramètres d'URL]. */
const STYLE_QUERIES: [string, string][] = APP_STYLES.flatMap((s) => [
  [s.id, `style=${s.id}`] as [string, string],
  ...s.intensities.map((i) => [`${s.id}-${i.id}`, `style=${s.id}&intensite=${i.id}`] as [string, string]),
]);

const shots: Shot[] = [];
for (const mode of ["light", "dark"]) {
  for (const [style, query] of STYLE_QUERIES) {
    shots.push({ name: `apercu-${style}-${mode}`, query: `view=apercu&mode=${mode}&${query}`, height: 860, check: checkContrast });
  }
  for (const [style, query] of STYLE_QUERIES.filter(([id]) => /autocollant|trame/.test(id))) {
    shots.push({ name: `composants-${style}-${mode}`, query: `view=composants&mode=${mode}&${query}`, height: 1560, check: checkContrast });
    shots.push({
      name: `menu-${style}-${mode}`,
      query: `view=composants&mode=${mode}&${query}`,
      height: 1560,
      check: checkContrast,
      step: async (p) => {
        for (const b of await p.$$("button")) {
          if ((await b.evaluate((e) => e.textContent))?.trim() === "Options") {
            await b.focus();
            await p.keyboard.press("Enter");
          }
        }
        await p.waitForSelector('[role="menu"]');
      },
    });
  }
  for (const view of ["composants", "styles", "theme"]) {
    shots.push({ name: `${view}-${mode}`, query: `view=${view}&mode=${mode}` });
  }
  for (const [style, query] of STYLE_QUERIES) {
    shots.push({
      name: `shadcn-${style}-${mode}`,
      query: `view=shadcn&mode=${mode}&${query}`,
      height: 1100,
      check: checkShadcnMetrics,
    });
  }
  shots.push({
    name: `shadcn-menu-${mode}`,
    query: `view=shadcn&mode=${mode}`,
    height: 1100,
    step: async (p) => {
      for (const b of await p.$$("button")) {
        if ((await b.evaluate((e) => e.textContent))?.trim() === "Menu shadcn") {
          await b.focus();
          await p.keyboard.press("Enter");
        }
      }
      await p.waitForSelector('[data-slot="dropdown-menu-content"]');
    },
  });
  shots.push({
    name: `menu-${mode}`,
    query: `view=composants&mode=${mode}`,
    step: async (p) => {
      for (const b of await p.$$("button")) {
        if ((await b.evaluate((e) => e.textContent))?.trim() === "Options") {
          await b.focus();
          await p.keyboard.press("Enter");
        }
      }
      await p.waitForSelector('[role="menu"]');
    },
  });
  shots.push({
    name: `select-${mode}`,
    query: `view=composants&mode=${mode}`,
    height: 700,
    step: async (p) => {
      for (const box of await p.$$('[role="combobox"]')) {
        if ((await box.evaluate((e) => e.textContent))?.includes("En cours")) await box.click();
      }
      await p.waitForSelector('[role="listbox"]');
    },
  });
  shots.push({
    name: `focus-${mode}`,
    query: `view=apercu&mode=${mode}`,
    height: 400,
    step: async (p) => {
      for (let i = 0; i < 9; i++) await p.keyboard.press("Tab");
    },
  });
}

const server = await preview({ configFile: join(import.meta.dir, "../demo/vite.config.ts"), preview: { port: 4174, strictPort: false } });
const base = server.resolvedUrls?.local[0] ?? "http://localhost:4174/";
const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", ...(process.platform === "linux" ? ["--no-sandbox"] : [])] });
mkdirSync(out, { recursive: true });

let failed = 0;
for (const s of shots.filter((x) => !only.length || only.some((o) => x.name.includes(o)))) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  try {
    await page.setViewport({ width: 1440, height: s.height ?? 1500 });
    await page.goto(`${base}?${s.query}`, { waitUntil: "networkidle0" });
    await page.evaluate(() => document.fonts.ready);
    if (s.step) await s.step(page);
    await new Promise((r) => setTimeout(r, 150));
    await page.screenshot({ path: join(out, `${s.name}.png`) as `${string}.png` });
    if (s.check) errors.push(...(await s.check(page)));
    if (errors.length) throw new Error(errors.join("\n"));
    console.log(`ok    ${s.name}`);
  } catch (e) {
    failed++;
    console.log(`ÉCHEC ${s.name} : ${e instanceof Error ? e.message : e}`);
  } finally {
    await context.close();
  }
}

await browser.close();
await new Promise<void>((r) => server.httpServer.close(() => r()));
process.exit(failed ? 1 : 0);
