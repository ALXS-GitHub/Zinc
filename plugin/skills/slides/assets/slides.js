/* ── slides · moteur d'une présentation 16:9 (Zinc · Écrit) ────────────────────────────
   Source unique : skills/slides/assets/slides.js, injecté par scripts/render.py après ecrit.js (et la coloration
   du code si le deck en a). Il pose le pied de chaque slide (titre du deck, partie, numéro), met les slides à
   l'échelle de la fenêtre et gère les vues :
     (rien)      les slides l'une sous l'autre ; touche P ou bouton : présenter
     #present    une slide à la fois en plein écran ; flèches, espace, Page suivante, clic ; Échap pour sortir
     #slide-4    la slide 4 seule, à l'échelle 1 (capture, lien direct)
     #overview   trois slides par ligne
     #notes      les slides avec les notes de l'orateur (.sl-notes) en dessous
     #dark       le deck en sombre (aussi : bouton Sombre, ou touche M)
     #check      rapport de contrôle pour scripts/render.py (débordements, texte sous 24 px, structure)
   La vue peut aussi venir de <html data-deck-view="…">. Aucune couleur ni mesure ici : le style est dans slides.css. */
(() => {
  const html = document.documentElement;
  const hash = location.hash.slice(1);
  const el = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
  if (/(^|-)dark($|-)/.test(hash)) html.dataset.mode = "dark";
  let slides = [], current = 0;

  function feet() {
    const deck = document.querySelector(".deck");
    const title = deck ? deck.dataset.title || "" : "";
    slides.forEach((s, i) => {
      s.id = s.id || `slide-${i + 1}`;
      s.querySelectorAll(":scope > .sl-panel > .sl-foot").forEach(f => f.remove());
      const panel = s.querySelector(":scope > .sl-panel");
      if (!panel) return;
      const tag = s.querySelector(".sl-eyebrow .sl-tag, .sl-part .sl-tag");
      const eyebrow = s.querySelector(".sl-eyebrow");
      let part = "";
      if (eyebrow) part = [...eyebrow.childNodes].filter(n => !(n.classList && n.classList.contains("sl-tag"))).map(n => n.textContent).join("").trim();
      else if (s.classList.contains("sl-part")) part = (s.querySelector("h1") || {}).textContent || "";
      if (s.dataset.part) part = s.dataset.part;
      const left = el("span");
      left.textContent = [title, [tag && tag.textContent.trim(), part].filter(Boolean).join(" ")].filter(Boolean).join(" · ");
      const right = el("span");
      const num = el("b"); num.textContent = String(i + 1).padStart(2, "0");
      right.append(num, ` / ${slides.length}`);
      const foot = el("div", "sl-foot"); foot.append(left, right);
      panel.append(foot);
    });
  }

  function scale() {
    const view = html.dataset.deckView || "";
    let k = 1;
    if (view === "present") k = Math.min(innerWidth / 1920, innerHeight / 1080);
    else if (view === "overview") k = Math.min(1, (Math.min(innerWidth, 1920) - 24 * 4) / 3 / 1920);
    else if (view === "" || view === "notes") k = Math.min(1, (innerWidth - 32) / 1920);
    document.querySelectorAll(".deck").forEach(d => d.style.setProperty("--sl-scale", String(k)));
  }

  function show(i) {
    current = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach((s, j) => s.classList.toggle("is-current", j === current));
  }

  function present(on) {
    if (on) {
      html.dataset.deckView = "present";
      const seen = slides.findIndex(s => s.getBoundingClientRect().bottom > 80);
      show(seen < 0 ? 0 : seen);
      if (document.fullscreenEnabled && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    } else {
      delete html.dataset.deckView;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
    scale();
    if (!on && slides[current]) slides[current].scrollIntoView({ block: "center" });
  }

  function keys() {
    addEventListener("keydown", e => {
      if (e.target.closest && e.target.closest("input, textarea, [contenteditable]")) return;
      const view = html.dataset.deckView;
      if (view !== "present") {
        if ((e.key === "p" || e.key === "P") && !e.ctrlKey && !e.metaKey) { e.preventDefault(); present(true); }
        return;
      }
      const next = ["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key);
      const prev = ["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key);
      if (next || prev) { e.preventDefault(); show(current + (next ? 1 : -1)); }
      else if (e.key === "Home") show(0);
      else if (e.key === "End") show(slides.length - 1);
      else if (e.key === "Escape") present(false);
    });
    addEventListener("click", e => {
      if (html.dataset.deckView !== "present" || e.target.closest("a, button, .zn-codetabs")) return;
      show(current + (e.clientX < innerWidth / 3 ? -1 : 1));
    });
    document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && html.dataset.deckView === "present") present(false); });
  }

  // Bascule Clair / Sombre, à l'écran seulement : l'impression et le PDF sont toujours clairs.
  function modeToggle() {
    // Une image a son propre fond, en général blanc : elle garde le thème clair quand le reste passe en sombre.
    document.querySelectorAll(".sl-fig img, .zn-figure img").forEach(i => { if (!i.dataset.theme) i.dataset.theme = "light"; });
    if ("noToggle" in html.dataset || /(^|-)(check|overview|slide)/.test(hash)) return;
    const box = document.createElement("div");
    box.className = "mode-fab"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Mode d'affichage");
    const set = m => { html.dataset.mode = m; box.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.m === m))); };
    [["light", "Clair"], ["dark", "Sombre"]].forEach(([m, label]) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.dataset.m = m;
      b.addEventListener("click", () => set(m)); box.append(b);
    });
    document.body.append(box);
    set(html.dataset.mode === "dark" ? "dark" : "light");
    addEventListener("keydown", e => {
      if ((e.key === "m" || e.key === "M") && !e.ctrlKey && !e.metaKey && !e.target.closest("input, textarea, [contenteditable]")) set(html.dataset.mode === "dark" ? "light" : "dark");
    });
  }

  function button() {
    if (document.querySelector(".deck-present")) return;
    const b = el("button", "deck-present");
    b.type = "button";
    b.textContent = "Présenter";
    b.title = "Présenter (P) ; flèches pour avancer, Échap pour sortir";
    b.addEventListener("click", () => present(true));
    document.body.append(b);
  }

  function check() {
    const issues = [];
    const deck = document.querySelector(".deck");
    if (!deck) issues.push("pas de <main class=\"deck\"> : partir de templates/deck.html");
    else if (!deck.dataset.title) issues.push("deck sans data-title : il donne le titre du pied de chaque slide");
    if (!slides.length) issues.push("aucune slide (<section class=\"sl\">)");
    const zoomOf = e => { let z = 1; for (let a = e; a && !a.classList.contains("sl"); a = a.parentElement) z *= parseFloat(getComputedStyle(a).zoom) || 1; return z; };
    slides.forEach((s, i) => {
      const n = `slide ${i + 1}`;
      const panel = s.querySelector(":scope > .sl-panel");
      if (!panel) { issues.push(`${n} : pas de .sl-panel`); return; }
      const cover = s.classList.contains("sl-cover"), part = s.classList.contains("sl-part");
      if (part && s.dataset.theme !== "dark") issues.push(`${n} : intercalaire sans data-theme="dark"`);
      if (!cover && !part && !panel.querySelector("h2, .sl-big, .sl-quote")) issues.push(`${n} : pas de titre (h2), ni de grand énoncé, ni de citation`);
      if ((cover || part) && !panel.querySelector("h1")) issues.push(`${n} : couverture ou intercalaire sans h1`);
      const box = panel.getBoundingClientRect(), k = parseFloat(getComputedStyle(s).zoom) || 1;
      const foot = panel.querySelector(":scope > .sl-foot");
      const fr = foot && foot.getBoundingClientRect();
      const floor = fr && fr.height ? fr.top - 12 * k : box.bottom - 48 * k;
      panel.querySelectorAll("*").forEach(e => {
        if (e.closest(".sl-foot, .sl-notes, svg")) return;
        const r = e.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const what = `<${e.tagName.toLowerCase()}> « ${e.textContent.trim().slice(0, 40)} »`;
        if (r.right > box.right - 40 * k + 1) issues.push(`${n} : déborde à droite : ${what}`);
        else if (r.bottom > floor + 1 && !e.closest(".sl-cover .sl-by")) issues.push(`${n} : descend sur le pied ou hors de la slide : ${what}`);
        const own = [...e.childNodes].some(t => t.nodeType === 3 && t.textContent.trim());
        if (own) {
          const px = parseFloat(getComputedStyle(e).fontSize) * zoomOf(e);
          if (px < 23.5) issues.push(`${n} : texte à ${Math.round(px)} px (24 px au moins) : ${what}`);
        }
      });
    });
    document.querySelectorAll("img").forEach(img => { if (!img.complete || !img.naturalWidth) issues.push("image non chargée : " + (img.getAttribute("src") || "").slice(0, 60)); });
    const rep = el("script"); rep.type = "application/json"; rep.id = "deck-report";
    rep.textContent = JSON.stringify({ issues: [...new Set(issues)].slice(0, 60), slides: slides.length, height: html.scrollHeight,
      chrome: [Math.max(0, outerWidth - innerWidth), Math.max(0, outerHeight - innerHeight)] });
    document.body.append(rep);
  }

  function run() {
    slides = [...document.querySelectorAll(".deck > .sl")];
    feet();
    const checking = /(^|-)check($|-)/.test(hash);
    const m = /^slide-(\d+)/.exec(hash), first = hash.split("-")[0];
    if (m) { html.dataset.deckView = "slide"; show(parseInt(m[1], 10) - 1); }
    else if (["present", "overview", "notes"].includes(first)) html.dataset.deckView = first;
    else if (checking) html.dataset.deckView = "check";   // toutes les slides, à l'échelle 1
    if (html.dataset.deckView === "present") show(0);
    scale();
    addEventListener("resize", scale);
    keys();
    button();
    addEventListener("beforeprint", () => document.querySelectorAll(".deck").forEach(d => d.style.setProperty("--sl-scale", "1")));
    addEventListener("afterprint", scale);
    if (checking) (document.fonts ? document.fonts.ready : Promise.resolve()).then(check);
  }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", run); else run();
})();
