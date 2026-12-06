/* ── doc-site · moteur ───────────────────────────────────────────────────────────
   Source unique : skills/doc-site/assets/site.js, injecté par scripts/build.py (après highlight.js et ecrit.js).
   Navigation entre pages (un fichier : #/page/ancre ; plusieurs : page.html#ancre), recherche, « Sur cette
   page » (à droite, ou replié sous le titre), sélecteur Auto / Clair / Sombre, tiroir sur téléphone,
   rapport de contrôle (?check). */
(() => {
  const html = document.documentElement, SITE = window.SITE || { pages: [], index: [] };
  const single = html.dataset.siteMode === "single";
  const flags = location.search;   // ?dark, ?light, ?check (le # sert à la navigation)
  const pageUrl = (slug, anchor) => single ? "#/" + slug + (anchor ? "/" + anchor : "") : slug + ".html" + (anchor ? "#" + anchor : "");

  // ── Mode clair / sombre : auto (appareil), ou choisi et mémorisé ──
  const MODES = ["auto", "light", "dark"];
  let saved = null;
  try { saved = localStorage.getItem("doc-site-mode"); } catch (e) { /* stockage indisponible */ }
  // En plusieurs fichiers ouverts depuis le disque, chaque fichier peut avoir son propre stockage : le mode
  // voyage aussi dans l'adresse des liens (?mode=…).
  const urlMode = new URLSearchParams(location.search).get("mode");
  if (MODES.includes(urlMode)) { saved = urlMode; try { localStorage.setItem("doc-site-mode", urlMode); } catch (e) { /* idem */ } }
  if (/[?&]dark\b/.test(flags)) saved = "dark";
  if (/[?&]light\b/.test(flags)) saved = "light";
  const mode = () => html.dataset.mode || "auto";
  function applyMode(m) {
    if (m === "auto") delete html.dataset.mode; else html.dataset.mode = m;
    document.querySelectorAll(".mode-seg button").forEach(b => b.setAttribute("aria-checked", String(b.dataset.mode === m)));
  }
  function setMode(m) {
    applyMode(m);
    try { localStorage.setItem("doc-site-mode", m); } catch (e) { /* idem */ }
  }
  if (saved && MODES.includes(saved)) applyMode(saved);

  // ── Page courante ──
  function current() {
    if (!single) return { slug: html.dataset.page, anchor: location.hash.slice(1) };
    const m = location.hash.match(/^#\/([^/]+)(?:\/(.+))?$/);
    const slug = m && SITE.pages.some(p => p.slug === m[1]) ? m[1] : (SITE.pages[0] || {}).slug;
    return { slug, anchor: m ? m[2] : "" };
  }

  const headingText = h => [...h.childNodes].filter(n => !(n.classList && n.classList.contains("anchor"))).map(n => n.textContent).join("").trim();
  function tocLinks(section) {
    return [...section.querySelectorAll(":scope > h2")].map(h => {
      const a = document.createElement("a");
      a.href = pageUrl(section.dataset.page, h.id); a.textContent = headingText(h); a.dataset.target = h.id;
      return a;
    });
  }
  function buildToc(section) {
    const toc = document.querySelector(".site-toc nav");
    const links = tocLinks(section);
    if (toc) toc.replaceChildren(...(links.length >= 2 ? links : []));
    // Sommaire replié, sous le chapeau, pour les écrans sans colonne de droite.
    section.querySelectorAll(".site-toc-fold").forEach(d => d.remove());
    if (links.length < 2) return;
    const fold = document.createElement("details");
    fold.className = "site-toc-fold";
    const sum = document.createElement("summary"); sum.textContent = "Sur cette page";
    const nav = document.createElement("nav"); nav.append(...tocLinks(section));
    nav.addEventListener("click", () => { fold.open = false; });
    fold.append(sum, nav);
    const lead = section.querySelector(":scope > .zn-lead") || section.querySelector(":scope > h1");
    if (lead) lead.after(fold);
  }

  function show() {
    const { slug, anchor } = current();
    let section = null;
    document.querySelectorAll(".site-page").forEach(s => {
      const on = s.dataset.page === slug;
      if (single) s.hidden = !on;
      if (on) section = s;
    });
    if (!section) return;
    document.querySelectorAll(".nav-item").forEach(a => {
      const on = a.dataset.page === slug;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    const page = SITE.pages.find(p => p.slug === slug);
    if (single && page) document.title = page.title + " · " + SITE.title;
    buildToc(section);
    html.classList.remove("nav-open");
    const target = anchor && document.getElementById(anchor);
    if (target) target.scrollIntoView(); else if (single) scrollTo(0, 0);
    spy();
  }

  // La section lue, dans « Sur cette page »
  function spy() {
    const links = [...document.querySelectorAll(".site-toc nav a")];
    let active = null;
    links.forEach(a => { const h = document.getElementById(a.dataset.target); if (h && h.getBoundingClientRect().top < 140) active = a; });
    links.forEach(a => a.classList.toggle("active", a === (active || links[0])));
  }

  // ── Recherche ──
  const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  function search(q) {
    const terms = norm(q).split(/\s+/).filter(t => t.length > 1);
    if (!terms.length) return [];
    const out = [];
    SITE.index.forEach(e => {
      const hay = norm(e.title + " " + e.heading + " " + e.text);
      if (!terms.every(t => hay.includes(t))) return;
      let score = 0;
      terms.forEach(t => { if (norm(e.title).includes(t)) score += 4; if (norm(e.heading).includes(t)) score += 3; score += 1; });
      out.push({ e, score });
    });
    return out.sort((a, b) => b.score - a.score).slice(0, 8).map(r => r.e);
  }
  function wireSearch() {
    const input = document.querySelector(".site-search input"), box = document.querySelector(".search-results");
    if (!input || !box) return;
    let sel = -1;
    const render = () => {
      const res = search(input.value);
      sel = -1;
      if (!input.value.trim()) { box.replaceChildren(); return; }
      if (!res.length) { const d = document.createElement("div"); d.className = "none"; d.textContent = "Aucun résultat"; box.replaceChildren(d); return; }
      box.replaceChildren(...res.map(e => {
        const a = document.createElement("a"); a.href = pageUrl(e.slug, e.anchor);
        a.textContent = e.heading || e.title;
        if (e.heading) { const s = document.createElement("small"); s.textContent = e.title; a.append(s); }
        a.addEventListener("click", () => { input.value = ""; box.replaceChildren(); });
        return a;
      }));
    };
    input.addEventListener("input", render);
    input.addEventListener("keydown", ev => {
      const items = [...box.querySelectorAll("a")];
      if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
        if (!items.length) return;
        ev.preventDefault(); sel = (sel + (ev.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        items.forEach((a, i) => a.classList.toggle("active", i === sel));
      } else if (ev.key === "Enter" && items.length) { const a = items[Math.max(sel, 0)]; a.click(); location.href = a.href; }
      else if (ev.key === "Escape") { input.value = ""; box.replaceChildren(); input.blur(); }
    });
    addEventListener("keydown", ev => {
      if (ev.key === "/" && document.activeElement !== input && !/^(input|textarea)$/i.test(document.activeElement.tagName)) {
        ev.preventDefault(); html.classList.add("nav-open"); input.focus();
      }
    });
    document.querySelectorAll(".site-bar-search").forEach(b => b.addEventListener("click", () => { html.classList.add("nav-open"); setTimeout(() => input.focus(), 50); }));
  }

  // ── Contrôle (?check) : rapport lu par build.py ──
  function check() {
    const issues = [], slugs = new Set(SITE.pages.map(p => p.slug));
    document.querySelectorAll(".site-page").forEach(s => {
      const name = s.dataset.page;
      if (single) s.hidden = false;
      const h1 = s.querySelectorAll("h1").length;
      if (h1 !== 1) issues.push(`page ${name} : ${h1} titre(s) h1, il en faut exactement un`);
      if (s.textContent.trim().length < 20) issues.push(`page ${name} : presque vide`);
      if (!s.querySelector(":scope > .zn-lead")) issues.push(`page ${name} : pas de chapeau <p class="zn-lead"> sous le h1`);
      const right = s.getBoundingClientRect().right + 1;
      s.querySelectorAll("*").forEach(el => {
        if (el.closest("pre, .zn-table-wrap, svg, math, .site-toc-fold")) return;
        const r = el.getBoundingClientRect();
        if (r.width && r.right > right) issues.push(`page ${name} : déborde à droite : <${el.tagName.toLowerCase()}> « ${el.textContent.trim().slice(0, 40)} »`);
      });
      s.querySelectorAll(".zn-callout").forEach(el => { if (!el.querySelector(":scope > .zn-callout-title")) issues.push(`page ${name} : encadré sans titre (.zn-callout-title)`); });
      s.querySelectorAll(".zn-code").forEach(el => { if (!el.querySelector(":scope > .zn-code-bar")) issues.push(`page ${name} : bloc de code sans barre de titre (.zn-code-bar)`); });
      s.querySelectorAll("table:not(.zn-table)").forEach(() => issues.push(`page ${name} : tableau sans classe zn-table`));
      // Une page de doc explique : il faut du texte rédigé, pas seulement du code, des tableaux et des blocs.
      const words = t => (t.match(/[\p{L}\p{N}]+/gu) || []).length;
      const prose = [...s.querySelectorAll(":scope > p:not(.site-crumb), :scope > ul:not([class]) > li, :scope > ol:not([class]) > li")].reduce((n, p) => n + words(p.textContent), 0);
      const skip = [...s.querySelectorAll(".site-pager, .site-toc-fold, .site-crumb")].reduce((n, e) => n + words(e.textContent), 0);
      const total = words(s.textContent) - skip;
      if (prose < 80) issues.push(`page ${name} : moins de 80 mots de texte rédigé — une page de doc explique avant de lister`);
      else if (total && prose / total < .45) issues.push(`page ${name} : plus de blocs que de texte rédigé (${Math.round(100 * prose / total)} % de prose)`);
      if (single) s.hidden = s.dataset.page !== current().slug;
    });
    document.querySelectorAll("img").forEach(img => { if (!img.complete || !img.naturalWidth) issues.push("image non chargée : " + (img.getAttribute("src") || "").slice(0, 60)); });
    document.querySelectorAll('a[href^="#/"]').forEach(a => { const m = a.getAttribute("href").match(/^#\/([^/]+)/); if (m && !slugs.has(m[1])) issues.push("lien vers une page inconnue : " + a.getAttribute("href")); });
    const rep = document.createElement("script");
    rep.type = "application/json"; rep.id = "site-report";
    rep.textContent = JSON.stringify({ issues: [...new Set(issues)].slice(0, 60), height: html.scrollHeight,
      chrome: [Math.max(0, outerWidth - innerWidth), Math.max(0, outerHeight - innerHeight)] });
    document.body.append(rep);
  }

  function run() {
    document.querySelectorAll(".mode-seg button").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));
    applyMode(mode());
    document.querySelectorAll(".site-bar-menu").forEach(b => b.addEventListener("click", () => html.classList.add("nav-open")));
    document.querySelectorAll(".site-nav-close, .site-scrim").forEach(b => b.addEventListener("click", () => html.classList.remove("nav-open")));
    addEventListener("keydown", ev => { if (ev.key === "Escape") html.classList.remove("nav-open"); });
    if (!single) document.addEventListener("click", ev => {
      const a = ev.target.closest && ev.target.closest("a[href]");
      if (!a || /^[a-z]+:|^\/\//i.test(a.getAttribute("href")) || !/\.html(#|$)/.test(a.getAttribute("href"))) return;
      const u = new URL(a.href);
      u.searchParams.set("mode", mode());
      a.href = u.href;
    });
    wireSearch();
    show();
    if (single) addEventListener("hashchange", show);
    addEventListener("scroll", spy, { passive: true });
    if (/[?&]nav\b/.test(flags)) html.classList.add("nav-open");   // capture du tiroir ouvert
    if (/[?&]check\b/.test(flags)) (document.fonts ? document.fonts.ready : Promise.resolve()).then(check);
  }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", run); else run();
})();
