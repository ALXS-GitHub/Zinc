/**
 * Outils CSS des styles : un style s'écrit une fois, avec les classes de Zinc, sans préfixe. Ce module
 * le met en portée ([data-style="…"]) et en tire le miroir shadcn (data-slot).
 *
 * Raccourcis reconnus dans styles/<id>/*.css :
 *   :style { … }              la racine du style (variables --st-*), redéclarée dans chaque zone de thème
 *   @sombre { … }             seulement en mode sombre
 *   @intensite doux { … }     seulement avec data-intensity="doux"
 */
export interface Rule {
  type: "rule";
  selectors: string[];
  body: string;
}
export interface Block {
  type: "at";
  name: string;
  params: string;
  children: Node[];
}
export type Node = Rule | Block;

/** Découpe sur `sep` au premier niveau (hors parenthèses, crochets et chaînes). */
export function splitTop(text: string, sep: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let quote = "";
  let cur = "";
  for (const c of text) {
    if (quote) {
      if (c === quote) quote = "";
    } else if (c === '"' || c === "'") quote = c;
    else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    if (c === sep && !depth && !quote) {
      out.push(cur.trim());
      cur = "";
    } else cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

export function parse(css: string, file = "css"): Node[] {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let i = 0;
  function block(): Node[] {
    const nodes: Node[] = [];
    let head = "";
    let quote = "";
    while (i < src.length) {
      const c = src[i++] as string;
      if (quote) {
        head += c;
        if (c === quote) quote = "";
        continue;
      }
      if (c === '"' || c === "'") {
        quote = c;
        head += c;
      } else if (c === "}") {
        if (head.trim()) throw new Error(`${file} : déclaration hors d'une règle : ${head.trim().slice(0, 60)}`);
        return nodes;
      } else if (c === "{") {
        const h = head.trim().replace(/\s+/g, " ");
        head = "";
        const at = /^@([\w-]+)\s*(.*)$/.exec(h);
        if (at) nodes.push({ type: "at", name: at[1] as string, params: at[2] as string, children: block() });
        else nodes.push({ type: "rule", selectors: splitTop(h, ","), body: body() });
      } else head += c;
    }
    if (head.trim()) throw new Error(`${file} : fin inattendue après « ${head.trim().slice(0, 60)} »`);
    return nodes;
  }
  function body(): string {
    let out = "";
    let quote = "";
    while (i < src.length) {
      const c = src[i++] as string;
      if (quote) {
        if (c === quote) quote = "";
      } else if (c === '"' || c === "'") quote = c;
      else if (c === "{") throw new Error(`${file} : règle imbriquée non prise en charge`);
      else if (c === "}") return out;
      out += c;
    }
    throw new Error(`${file} : accolade non fermée`);
  }
  return block();
}

const decls = (body: string, pad: string) =>
  splitTop(body, ";")
    .map((d) => `${pad}${d.replace(/\s+/g, " ")};`)
    .join("\n");

/** Où s'applique une règle : `app` lit le mode posé par le moteur, `ecrit` suit aussi l'appareil et data-mode. */
export type Target = "app" | "ecrit";

interface Ctx {
  id: string;
  dark: boolean;
  intensity?: string;
}

function roots(c: Ctx): string[] {
  const base = `[data-style="${c.id}"]${c.intensity ? `[data-intensity="${c.intensity}"]` : ""}`;
  return [base];
}

/** Met un sélecteur en portée. `:style` désigne la racine (et les zones de thème qu'elle contient). */
function scope(sel: string, c: Ctx, target: Target): string[] {
  const [base] = roots(c) as [string];
  const isRoot = sel === ":style";
  const self = sel.startsWith(":style") && !isRoot ? sel.slice(6) : null;
  if (!c.dark) {
    if (isRoot) return [base, `${base} :is([data-theme], .dark)`];
    if (self !== null) return [`${base}${self}`];
    return [`${base} ${sel}`];
  }
  const D = ':is([data-theme="dark"], .dark)';
  const forced = target === "ecrit" ? `, [data-mode="dark"]` : "";
  const own = target === "ecrit" ? `:is([data-theme="dark"], .dark${forced})` : D;
  if (isRoot) return [`${base}${own}`, `${D} ${base}`, `${base} ${D}`];
  if (self !== null) return [`${base}${own}${self}`];
  return [`${base}${own} ${sel}`, `${D} ${base} ${sel}`, `${base} ${D} ${sel}`];
}

/** Écrit les nœuds en portée. `map` traduit un sélecteur (miroir shadcn) ou renvoie [] pour l'écarter. */
export function emit(nodes: Node[], id: string, target: Target, opts: { pad?: string; map?: (sel: string) => string[] } = {}): string {
  const pad = opts.pad ?? "";
  const out: string[] = [];
  const walk = (list: Node[], c: Ctx, p: string) => {
    for (const n of list) {
      if (n.type === "at") {
        if (n.name === "sombre") {
          walk(n.children, { ...c, dark: true }, p);
          if (target === "ecrit") {
            // Sans mode forcé, un document suit l'appareil, à l'écran seulement.
            const inner: string[] = [];
            const auto = (l: Node[]) => {
              for (const r of l) {
                if (r.type !== "rule") throw new Error(`styles/${id} : @${r.name} dans @sombre`);
                const base = `[data-style="${id}"]:not([data-mode="light"])${c.intensity ? `[data-intensity="${c.intensity}"]` : ""}`;
                const sels = r.selectors.map((s) => (s === ":style" ? base : s.startsWith(":style") ? base + s.slice(6) : `${base} ${s}`));
                inner.push(`${p}  ${sels.join(`,\n${p}  `)} {\n${decls(r.body, `${p}    `)}\n${p}  }`);
              }
            };
            auto(n.children);
            out.push(`${p}@media screen and (prefers-color-scheme: dark) {\n${inner.join("\n")}\n${p}}`);
          }
        } else if (n.name === "intensite") walk(n.children, { ...c, intensity: n.params }, p);
        else {
          const at = out.length;
          walk(n.children, c, `${p}  `);
          const inner = out.splice(at);
          if (inner.length) out.push(`${p}@${n.name} ${n.params} {\n${inner.join("\n")}\n${p}}`);
        }
        continue;
      }
      const src = opts.map ? n.selectors.flatMap(opts.map) : n.selectors;
      if (!src.length) continue;
      const sels = src.flatMap((s) => scope(s, c, target));
      out.push(`${p}${sels.join(`,\n${p}`)} {\n${decls(n.body, `${p}  `)}\n${p}}`);
    }
  };
  walk(nodes, { id, dark: false }, pad);
  return out.join("\n");
}

// --- Miroir shadcn --------------------------------------------------------------------------------
const BTN = ':is([data-slot="button"], [data-slot$="-trigger"][data-variant][data-size]:not([data-slot="select-trigger"]))';
const TABS = '[data-slot="tabs-list"]:not([data-variant="line"])';
const slots = (...s: string[]) => `:is(${s.map((x) => `[data-slot="${x}"]`).join(", ")})`;
const SLOTS: Record<string, string> = {
  "zn-btn": `${BTN}:not([data-variant="link"])`,
  "zn-btn-primary": `${BTN}[data-variant="default"]`,
  "zn-btn-secondary": `${BTN}[data-variant="outline"]`,
  "zn-btn-ghost": `${BTN}[data-variant="ghost"]`,
  "zn-btn-danger": `${BTN}[data-variant="destructive"]`,
  "zn-btn-sm": ':is([data-size="sm"], [data-size="xs"])',
  "zn-input": slots("input", "textarea", "select-trigger", "input-group"),
  "zn-field-label": slots("label", "field-label"),
  "zn-tabs-list": TABS,
  "zn-tab": `${TABS} [data-slot="tabs-trigger"]`,
  "zn-card": '[data-slot="card"]',
  "zn-card-title": '[data-slot="card-title"]',
  "zn-tag": '[data-slot="badge"]',
  "zn-switch": '[data-slot="switch"]',
  "zn-switch-thumb": '[data-slot="switch-thumb"]',
  "zn-checkbox": '[data-slot="checkbox"]',
  "zn-menu": slots("dropdown-menu-content", "dropdown-menu-sub-content", "context-menu-content", "context-menu-sub-content", "menubar-content", "select-content", "popover-content", "hover-card-content", "command"),
  "zn-menu-item": slots("dropdown-menu-item", "dropdown-menu-checkbox-item", "dropdown-menu-radio-item", "dropdown-menu-sub-trigger", "context-menu-item", "select-item", "command-item"),
  "zn-menu-shortcut": slots("dropdown-menu-shortcut", "context-menu-shortcut", "command-shortcut"),
  "zn-menu-label": slots("dropdown-menu-label", "select-label", "context-menu-label"),
};

/** `.zn-btn-secondary:hover` → le même état du bouton shadcn `outline`. [] si rien n'y correspond. */
export function toShadcn(sel: string): string[] {
  if (sel.startsWith(":style")) return [];
  if (sel.includes("[data-slot=")) return [sel];
  let ok = true;
  const out = sel.replace(/\.(-?[A-Za-z_][\w-]*)/g, (_, cls: string) => {
    if (cls === "is-danger") return '[data-variant="destructive"]';
    if (cls === "is-focus" || cls === "is-invalid") return `.${cls}`;
    const slot = SLOTS[cls];
    if (!slot) ok = false;
    return slot ?? "";
  });
  if (!ok) return [];
  // Un groupe de champs montre son focus par son contenu.
  if (/^\.zn-input:.*:focus/.test(sel) && !sel.includes("::")) return [out, '[data-slot="input-group"]:focus-within'];
  return [out];
}
