/**
 * Le style courant (Panneau, Autocollant…) : appliqué sur le document, enregistré à part du thème de couleur.
 * Une app n'en a besoin que si elle laisse l'utilisateur changer de style ; sinon, `data-style` sur <html> suffit.
 */
import { DEFAULT_STYLE, STYLES, type StyleId } from "../styles/catalogue";

export { DEFAULT_STYLE, STYLES, type StyleId };

export const STYLE_STORAGE_KEY = "zinc:style";

export interface StyleChoice {
  id: StyleId;
  /** Une des intensités du style (`doux`…), ou rien pour la normale. */
  intensity?: string;
}

/** Les styles utilisables dans une app (Surligneur, par exemple, n'existe que pour l'écrit). */
export const APP_STYLES = STYLES.filter((s) => (s.supports as readonly string[]).includes("app"));

export function styleById(id: string) {
  return STYLES.find((s) => s.id === id);
}

/** Valide un choix : style connu et utilisable dans une app, intensité connue de ce style. */
export function parseStyle(value: unknown): StyleChoice | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const style = APP_STYLES.find((s) => s.id === v.id);
  if (!style) return null;
  const intensity = (style.intensities as readonly { id: string }[]).find((i) => i.id === v.intensity)?.id;
  return intensity ? { id: style.id, intensity } : { id: style.id };
}

/** Pose `data-style` et `data-intensity` (Panneau n'en a pas). La feuille du style doit être importée par l'app. */
export function applyStyle(choice: StyleChoice, el: HTMLElement = document.documentElement): void {
  if (choice.id === DEFAULT_STYLE) el.removeAttribute("data-style");
  else el.setAttribute("data-style", choice.id);
  if (choice.intensity) el.setAttribute("data-intensity", choice.intensity);
  else el.removeAttribute("data-intensity");
}

export function loadStyle(key = STYLE_STORAGE_KEY): StyleChoice | null {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? parseStyle(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

/** Applique et enregistre un style. Silencieux si le stockage est indisponible. */
export function setStyle(choice: StyleChoice, key = STYLE_STORAGE_KEY): void {
  applyStyle(choice);
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(choice));
  } catch {
    /* stockage bloqué : le style reste appliqué pour la session */
  }
}

/** Style enregistré, sinon celui de l'app, sinon Panneau. L'applique et le renvoie. */
export function initStyle(defaults: StyleChoice = { id: DEFAULT_STYLE }, key = STYLE_STORAGE_KEY): StyleChoice {
  const choice = loadStyle(key) ?? defaults;
  applyStyle(choice);
  return choice;
}

/** À placer dans <head> avant les styles : pose le style enregistré avant le premier rendu. */
export function styleBootScript(defaults: StyleChoice = { id: DEFAULT_STYLE }, key = STYLE_STORAGE_KEY): string {
  const ids = APP_STYLES.map((s) => s.id);
  return `(function(){var c=${JSON.stringify(defaults)};try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(key)})||"null");if(s&&${JSON.stringify(ids)}.indexOf(s.id)>-1)c=s;}catch(e){}var r=document.documentElement;if(c.id!==${JSON.stringify(DEFAULT_STYLE)})r.setAttribute("data-style",c.id);if(c.intensity)r.setAttribute("data-intensity",c.intensity);})();`;
}
