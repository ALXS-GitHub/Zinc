/* ── pages · moteur ──────────────────────────────────────────────────────────────
   Source unique : skills/pages/assets/page.js, injecté par scripts/render.py (après highlight.js et ecrit.js,
   copies générées par bun run plugin : coloration du code, onglets de code .zn-codetabs, étapes ouvertes à l'impression).
   Ancres et numéros de section (étiquettes .zn-num), sommaire latéral, onglets de contenu, numéros d'étape,
   accordéons, avant/après, filtres, bouton Copier, bascule Auto / Clair / Sombre, rapport de contrôle (#check). */
(() => {
  const html = document.documentElement;
  const hash = location.hash.slice(1);
  if (/(^|-)dark($|-)/.test(hash)) html.dataset.mode = "dark";
  if (/(^|-)light($|-)/.test(hash)) html.dataset.mode = "light";
  const el = (tag, attrs = {}, text) => { const e = document.createElement(tag); Object.assign(e, attrs); if (text != null) e.textContent = text; return e; };

  function slug(text, used) {
    let s = text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
    let out = s, i = 2;
    while (used.has(out)) out = s + "-" + i++;
    used.add(out);
    return out;
  }

  // Sections : ancres, numéro de section dans une étiquette (.zn-num), sommaire latéral.
  function sections() {
    const used = new Set([...document.querySelectorAll("[id]")].map(e => e.id));
    const main = document.querySelector(".page-main");
    if (!main) return;
    const numbered = !main.classList.contains("no-numbers");
    let n = 0;
    main.querySelectorAll(":scope > section > h2, :scope > section > h3").forEach(h => {
      if (!h.id) h.id = slug(h.textContent.replace(/^\d+\.?\s*/, ""), used);
      if (h.tagName !== "H2" || !numbered || h.classList.contains("unnumbered")) return;
      n++;
      if (!h.querySelector(".zn-num")) h.prepend(el("span", { className: "zn-num" }, String(n)));
    });
    const toc = document.querySelector(".page-toc");
    if (toc) {
      const depth = +(toc.dataset.depth || 2);
      const label = h => [...h.childNodes].filter(c => !(c.classList && c.classList.contains("zn-num"))).map(c => c.textContent).join("").trim();
      toc.replaceChildren(...[...main.querySelectorAll(":scope > section > h2" + (depth > 2 ? ", :scope > section > h3" : ""))].map(h =>
        el("a", { href: "#" + h.id, className: h.tagName === "H3" ? "l3" : "" }, label(h))));
      const spy = () => {
        let cur = null;
        toc.querySelectorAll("a").forEach(a => { const t = document.getElementById(a.hash.slice(1)); if (t && t.getBoundingClientRect().top < 140) cur = a; });
        toc.querySelectorAll("a").forEach(a => a.classList.toggle("active", a === cur));
      };
      addEventListener("scroll", spy, { passive: true }); spy();
    }
  }

  // Onglets de contenu : <div class="tabs"><section data-tab="Nom">…</section>…</div>
  function tabs() {
    document.querySelectorAll(".tabs").forEach(box => {
      const panels = [...box.querySelectorAll(":scope > section[data-tab]")];
      if (!panels.length || box.querySelector(":scope > .tab-list")) return;
      const list = el("div", { className: "tab-list" }); list.setAttribute("role", "tablist");
      const select = i => panels.forEach((p, j) => { p.hidden = i !== j; list.children[j].setAttribute("aria-selected", i === j); list.children[j].tabIndex = i === j ? 0 : -1; });
      panels.forEach((p, i) => {
        const b = el("button", { type: "button" }, p.dataset.tab);
        b.setAttribute("role", "tab");
        b.addEventListener("click", () => select(i));
        b.addEventListener("keydown", ev => {
          if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") { const k = (i + (ev.key === "ArrowRight" ? 1 : -1) + panels.length) % panels.length; select(k); list.children[k].focus(); }
        });
        list.append(b);
      });
      box.prepend(list); select(0);
    });
  }

  // Étapes : numéro posé s'il manque ; accordéons à une seule question ouverte, « Q1 » ajouté.
  function folds() {
    document.querySelectorAll(".zn-steps").forEach(box => box.querySelectorAll(":scope > details.zn-step > summary").forEach((s, i) => {
      if (!s.querySelector(".zn-step-num")) s.prepend(el("span", { className: "zn-step-num" }, String(i + 1)));
    }));
    document.querySelectorAll(".accordion").forEach(box => {
      box.querySelectorAll(":scope > details").forEach((d, i) => {
        const s = d.querySelector("summary");
        if (s && !s.querySelector(".q")) s.prepend(el("span", { className: "q" }, "Q" + (i + 1)));
        d.addEventListener("toggle", () => { if (d.open) box.querySelectorAll(":scope > details[open]").forEach(o => { if (o !== d) o.open = false; }); });
      });
    });
  }

  // Avant / après : <div class="compare"><div data-state="Avant">…</div><div data-state="Après">…</div></div>
  function compares() {
    document.querySelectorAll(".compare").forEach(box => {
      const states = [...box.querySelectorAll(":scope > [data-state]")];
      if (states.length < 2 || box.querySelector(":scope > .switch")) return;
      const sw = el("div", { className: "switch" });
      const show = i => states.forEach((s, j) => { s.hidden = i !== j; sw.children[j].setAttribute("aria-pressed", i === j); });
      states.forEach((s, i) => { const b = el("button", { type: "button" }, s.dataset.state); b.addEventListener("click", () => show(i)); sw.append(b); });
      box.prepend(sw); show(0);
    });
  }

  // Filtres : <div class="filterable"> dont les éléments portent data-tags="a b".
  function filters() {
    document.querySelectorAll(".filterable").forEach(box => {
      const items = [...box.querySelectorAll("[data-tags]")];
      if (!items.length || box.querySelector(":scope > .filters")) return;
      const tags = [...new Set(items.flatMap(i => i.dataset.tags.split(/\s+/).filter(Boolean)))];
      const bar = el("div", { className: "filters" });
      let active = null;
      const apply = () => {
        items.forEach(i => i.hidden = active && !i.dataset.tags.split(/\s+/).includes(active));
        bar.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", (b.dataset.tag || null) === active));
      };
      const all = el("button", { type: "button" }, box.dataset.allLabel || "Tout");
      all.addEventListener("click", () => { active = null; apply(); });
      bar.append(all);
      tags.forEach(t => { const b = el("button", { type: "button" }, t.replace(/-/g, " ")); b.dataset.tag = t; b.addEventListener("click", () => { active = active === t ? null : t; apply(); }); bar.append(b); });
      box.prepend(bar); apply();
    });
  }

  // Bouton Copier dans la barre de chaque bloc de code.
  function copyButtons() {
    document.querySelectorAll(".zn-code").forEach(fig => {
      const bar = fig.querySelector(":scope > .zn-code-bar"), code = fig.querySelector("pre");
      if (!bar || !code || bar.querySelector(".copy-btn")) return;
      const b = el("button", { type: "button", className: "copy-btn" }, "Copier");
      b.addEventListener("click", () => {
        (navigator.clipboard ? navigator.clipboard.writeText(code.textContent) : Promise.reject()).then(() => { b.textContent = "Copié"; setTimeout(() => b.textContent = "Copier", 1400); }, () => {});
      });
      bar.append(b);
    });
  }

  // Bascule Auto / Clair / Sombre (sauf <html data-no-toggle>).
  function modeToggle() {
    // Une image a son propre fond, en général blanc : elle garde le thème clair quand le reste passe en sombre.
    document.querySelectorAll(".zn-figure img, figure img").forEach(i => { if (!i.dataset.theme) i.dataset.theme = "light"; });
    if ("noToggle" in html.dataset) return;
    const box = el("div", { className: "mode-fab" }); box.setAttribute("role", "group"); box.setAttribute("aria-label", "Mode d'affichage");
    const MODES = [["auto", "Auto"], ["light", "Clair"], ["dark", "Sombre"]];
    const set = m => {
      if (m === "auto") delete html.dataset.mode; else html.dataset.mode = m;
      box.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === m));
    };
    MODES.forEach(([m, label]) => { const b = el("button", { type: "button" }, label); b.dataset.m = m; b.addEventListener("click", () => set(m)); box.append(b); });
    document.body.append(box);
    set(html.dataset.mode || "auto");
  }

  // Impression : questions et autres <details> ouverts (les étapes .zn-step sont gérées par ecrit.js).
  let closed = [];
  addEventListener("beforeprint", () => { closed = [...document.querySelectorAll("details:not([open]):not(.zn-step)")]; closed.forEach(d => d.open = true); });
  addEventListener("afterprint", () => { closed.forEach(d => d.open = false); closed = []; });

  function check() {
    const issues = [], page = document.querySelector(".page"), main = document.querySelector(".page-main"), height = html.scrollHeight;   // avant de tout déplier
    if (!page || !main) issues.push("pas de .page > .page-main : partir de templates/page.html");
    else if (!main.classList.contains("zn-prose")) issues.push(".page-main sans la classe zn-prose : écrire <article class=\"page-main zn-prose\">");
    const h1 = document.querySelectorAll("h1");
    if (h1.length !== 1) issues.push(`${h1.length} titre(s) h1 : il en faut exactement un (dans .page-hero)`);
    document.querySelectorAll(".page-main > section").forEach(s => { if (!s.querySelector(":scope > h2")) issues.push("une <section> de .page-main sans h2"); });
    document.querySelectorAll(".zn-callout").forEach(e => { if (!e.querySelector(":scope > .zn-callout-title")) issues.push("encadré sans titre (.zn-callout-title) : " + e.textContent.trim().slice(0, 40)); });
    document.querySelectorAll(".page-main table:not(.zn-table)").forEach(t => issues.push("tableau sans la classe zn-table : " + t.textContent.trim().slice(0, 40)));
    document.querySelectorAll(".page-main pre").forEach(p => { if (!p.closest(".zn-code, .zn-codetabs")) issues.push("bloc <pre> hors d'un .zn-code ou .zn-codetabs : " + p.textContent.trim().slice(0, 40)); });
    document.querySelectorAll(".tabs").forEach(t => { if (!t.querySelector(":scope > section[data-tab]")) issues.push(".tabs sans <section data-tab>"); });
    // Interactifs dépliés pour mesurer tout le contenu
    document.querySelectorAll("[hidden]").forEach(e => e.hidden = false);
    document.querySelectorAll("details").forEach(d => d.open = true);
    const right = document.documentElement.clientWidth + 1;
    document.querySelectorAll(".page *").forEach(e => {
      if (e.closest("pre, .zn-table-wrap, svg, .page-toc, .mode-fab, .narrow-only")) return;
      const r = e.getBoundingClientRect();
      if (r.width && r.right > right) issues.push(`déborde de la page : <${e.tagName.toLowerCase()}> « ${e.textContent.trim().slice(0, 40)} »`);
    });
    document.querySelectorAll("img").forEach(img => { if (!img.complete || !img.naturalWidth) issues.push("image non chargée : " + (img.getAttribute("src") || "").slice(0, 60)); });
    const rep = el("script"); rep.type = "application/json"; rep.id = "page-report";
    rep.textContent = JSON.stringify({ issues: [...new Set(issues)].slice(0, 40), height,
      chrome: [Math.max(0, outerWidth - innerWidth), Math.max(0, outerHeight - innerHeight)] });
    document.body.append(rep);
  }

  function run() {
    sections(); tabs(); folds(); compares(); filters(); copyButtons(); modeToggle();
    if (/(^|-)check($|-)/.test(hash)) (document.fonts ? document.fonts.ready : Promise.resolve()).then(check);
  }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", run); else run();
})();
