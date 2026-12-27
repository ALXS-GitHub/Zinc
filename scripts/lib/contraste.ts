/** Contraste réel du texte dans une page ouverte : partagé par les captures des apps et de l'écrit. */
import type { Page } from "puppeteer-core";

/**
 * Contraste réel de chaque texte affiché, sur le fond qu'il a derrière lui (aplats et transparences composés ; un
 * dégradé ou une image ne se mesure pas, on garde l'aplat en dessous). Seuil 4,5:1. C'est le filet des styles, qui
 * recombinent les tokens autrement que Panneau.
 */
export async function checkContrast(page: Page): Promise<string[]> {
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
      // Repères de l'écrit (numéros, légendes, chiffres clés) : `accent-mark` est un choix assumé, sous 4,5:1 en clair.
      const mark = getComputedStyle(el).getPropertyValue("--accent-mark").trim();
      if (mark && rgba(mark).join() === c.join() && el.closest(".zn-prose, .document, .sl, .site-panel")) continue;
      const [a, b] = [lum(over(c, g)), lum(g)];
      const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (r < 4.5) out.add(`contraste ${r.toFixed(2)} : « ${el.textContent?.trim().slice(0, 24)} » (${el.className || el.tagName})`);
    }
    return [...out];
  });
}
