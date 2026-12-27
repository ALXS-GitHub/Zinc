/** Lecture et contrôle de styles/<id>/style.json : la liste des styles de Zinc. */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const ROOT = join(import.meta.dir, "../..");
export const STYLES_DIR = join(ROOT, "styles");

export interface StyleFont {
  /** Nom utilisé dans `tokens` : `"font-sans": "{jakarta}"`. */
  id: string;
  /** Paquet @fontsource, importé par la feuille du style. */
  package: string;
  /** Feuilles du paquet à importer, quand une seule ne suffit pas (graisses fixes, italique). */
  imports?: string[];
  /** Nom de la police, sans « Variable ». */
  family: string;
  /** Fichiers latins embarqués dans les documents et les schémas autonomes. */
  files?: string[];
}
export interface Style {
  id: string;
  name: string;
  order: number;
  family: "calme" | "expressif" | "annexe";
  supports: ("app" | "ecrit")[];
  summary: string;
  for: string;
  avoid: string;
  /** Intensités en plus de la normale : data-intensity="…". */
  intensities?: { id: string; name: string; summary: string }[];
  /** Neutre conseillé (graine du thème), si le style en a un. */
  neutral?: string;
  fonts?: StyleFont[];
  tokens: Record<string, string>;
}

const FAMILIES = ["calme", "expressif", "annexe"];

export const DEFAULT_STYLE = "panneau";

export function loadStyles(): Style[] {
  const styles = readdirSync(STYLES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !["apercus", "reserve"].includes(d.name))
    .map((d) => {
      const file = join(STYLES_DIR, d.name, "style.json");
      const s = JSON.parse(readFileSync(file, "utf8")) as Style;
      const bad = (m: string) => new Error(`styles/${d.name}/style.json : ${m}`);
      if (s.id !== d.name) throw bad(`id « ${s.id} » différent du dossier`);
      if (!/^[a-z][a-z0-9-]*$/.test(s.id)) throw bad("id invalide");
      if (!FAMILIES.includes(s.family)) throw bad(`family inconnue : ${s.family}`);
      for (const k of ["name", "summary", "for", "avoid"] as const) if (!s[k]) throw bad(`champ ${k} manquant`);
      if (!s.supports?.length) throw bad("supports vide");
      if (!existsSync(join(STYLES_DIR, d.name, "fiche.md"))) throw bad("fiche.md manquante");
      if (s.id !== DEFAULT_STYLE) {
        if (!existsSync(join(STYLES_DIR, d.name, "schema.css"))) throw bad("schema.css manquante : un schéma se fait dans tous les styles");
        if (s.supports.includes("app") !== existsSync(join(STYLES_DIR, d.name, "app.css"))) throw bad("app.css et supports ne concordent pas");
        if (s.supports.includes("ecrit") !== existsSync(join(STYLES_DIR, d.name, "ecrit.css"))) throw bad("ecrit.css et supports ne concordent pas");
      }
      return s;
    });
  return styles.sort((a, b) => a.order - b.order);
}

export const stack = (f: StyleFont) => `"${f.family} Variable", "${f.family}", "Segoe UI", ui-sans-serif, system-ui, sans-serif`;

export function styleFile(id: string, name: string): string {
  const p = join(STYLES_DIR, id, name);
  return existsSync(p) ? readFileSync(p, "utf8") : "";
}
