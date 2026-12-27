/* ── documents · moteur ──────────────────────────────────────────────────────────
   Source : skills/documents/assets/document.js, réinjecté par scripts/render.py (bloc doc-engine).
   Numérotation des titres en étiquettes Zinc (1, 1.1 ; annexes A, A.1), sommaire (sections, annexes, figures et
   tableaux), légendes « Figure 3. » / « Tableau 4. », renvois, notes de bas de page, rapport de contrôle (#check).
   Lettre, fiche mémo et email (.document.letter|memo|email) n'ont ni numérotation ni sommaire. */
(() => {
  const html = document.documentElement;
  const hash = location.hash.slice(1);
  if (/(^|-)light($|-)/.test(hash)) html.dataset.mode = "light";
  if (/(^|-)dark($|-)/.test(hash)) html.dataset.mode = "dark";
  const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const doc = document.querySelector(".document");
  const kind = doc ? (["letter", "memo", "email"].find(k => doc.classList.contains(k)) || "redige") : "redige";

  function slug(text, used) {
    let s = text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
    let out = s, i = 2;
    while (used.has(out)) out = s + "-" + i++;
    used.add(out);
    return out;
  }
  const used = new Set([...document.querySelectorAll("[id]")].map(e => e.id));
  const titleOf = h => (h.dataset.title || [...h.childNodes].filter(n => !(n.classList && n.classList.contains("zn-num"))).map(n => n.textContent).join("")).trim();

  // Titres h2 / h3 du corps et des annexes : une étiquette <span class="zn-num"> devant le titre.
  function number() {
    const heads = [];
    [[".doc-body", n => String(n)], [".annexes", n => LETTERS[n - 1] || String(n)]].forEach(([scope, fmt]) => {
      const root = document.querySelector(scope);
      if (!root) return;
      const c = [0, 0];
      root.querySelectorAll("h2, h3").forEach(h => {
        if (h.closest(".zn-callout, .zn-step, details, .zn-footnotes, .history")) return;
        const title = titleOf(h);
        h.dataset.title = title;
        if (!h.id) h.id = slug(title, used);
        if (h.classList.contains("unnumbered") || h.classList.contains("annexes-title")) return;
        const lvl = +h.tagName[1] - 2;
        c[lvl]++; if (lvl === 0) c[1] = 0;
        const num = [fmt(c[0]), ...c.slice(1, lvl + 1)].join(".");
        let tag = h.querySelector(":scope > .zn-num");
        if (!tag) { tag = document.createElement("span"); tag.className = "zn-num"; h.prepend(tag); }
        tag.textContent = num;
        h.dataset.ref = num;
        h.dataset.kind = scope === ".annexes" && lvl === 0 ? "annexe" : "section";
        heads.push(h);
      });
    });
    return heads;
  }

  // Figures et tableaux légendés : « Figure 3. », « Tableau 4. » (classe zn-caption-num, à l'accent).
  function captions() {
    const lists = [];
    let f = 0, t = 0;
    document.querySelectorAll(".document figure.zn-figure").forEach(fig => {
      const cap = fig.querySelector(":scope > figcaption");
      if (!cap) return;
      cap.classList.add("zn-caption");
      f++; fig.dataset.ref = f; fig.dataset.kind = "figure";
      if (!fig.id) fig.id = "figure-" + f;
      let s = cap.querySelector(".zn-caption-num");
      if (!s) { s = document.createElement("span"); s.className = "zn-caption-num"; cap.prepend(s); }
      s.textContent = `Figure ${f}.`;
      lists.push({ el: fig, label: `Figure ${f}.`, text: [...cap.childNodes].filter(n => n !== s).map(n => n.textContent).join("").trim() });
    });
    document.querySelectorAll(".document table.zn-table").forEach(tab => {
      const cap = tab.querySelector(":scope > caption");
      if (!cap) return;
      t++; tab.dataset.ref = t; tab.dataset.kind = "tableau";
      if (!tab.id) tab.id = "tableau-" + t;
      let s = cap.querySelector(".zn-caption-num");
      if (!s) { s = document.createElement("span"); s.className = "zn-caption-num"; cap.prepend(s); }
      s.textContent = `Tableau ${t}.`;
      lists.push({ el: tab, label: `Tableau ${t}.`, text: [...cap.childNodes].filter(n => n !== s).map(n => n.textContent).join("").trim() });
    });
    return lists;
  }

  // Sommaire : sections (et sous-sections si data-depth="2"), annexes, puis figures et tableaux.
  function toc(heads, lists) {
    const nav = document.querySelector("nav.toc");
    if (!nav) return;
    const depth = +(nav.dataset.depth || 2);
    const item = (h, cls) => {
      const li = document.createElement("li"), a = document.createElement("a");
      li.className = cls; a.href = "#" + h.id;
      const n = document.createElement("span"); n.className = "n"; n.textContent = h.dataset.ref;
      const t = document.createElement("span"); t.className = "t"; t.textContent = h.dataset.title;
      a.append(n, t); li.append(a);
      return li;
    };
    const body = document.createElement("ol"), annex = document.createElement("ol");
    heads.filter(h => +h.tagName[1] - 1 <= depth).forEach(h => {
      (h.closest(".annexes") ? annex : body).append(item(h, "l" + h.tagName[1]));
    });
    const title = document.createElement("h2");
    title.textContent = nav.dataset.title || "Sommaire";
    const parts = [title, body];
    const group = text => { const p = document.createElement("p"); p.className = "toc-group"; p.textContent = text; return p; };
    if (annex.children.length) parts.push(group("Annexes"), annex);
    if (lists.length && nav.dataset.lists !== "false") {
      const ol = document.createElement("ol"); ol.className = "toc-lists";
      lists.forEach(x => {
        const li = document.createElement("li"), a = document.createElement("a");
        a.href = "#" + x.el.id;
        const n = document.createElement("span"); n.className = "n"; n.textContent = x.label;
        const t = document.createElement("span"); t.className = "t"; t.textContent = x.text;
        a.append(n, t); li.append(a); ol.append(li);
      });
      parts.push(group("Figures et tableaux"), ol);
    }
    nav.replaceChildren(...parts);
  }

  // Renvois : <a class="ref" href="#id"></a> → « figure 2 », « tableau 1 », « section 3.2 », « annexe A ».
  function refs() {
    document.querySelectorAll("a.ref").forEach(a => {
      let target = document.getElementById((a.getAttribute("href") || "").slice(1));
      if (!target || a.textContent.trim()) return;
      if (!target.dataset.kind) target = target.querySelector("[data-kind]") || target;   // une <section> : son titre
      a.textContent = target.dataset.kind ? `${target.dataset.kind} ${target.dataset.ref}` : "ici";
    });
  }

  // Notes : <span class="fn">texte</span> → appel numéroté (zn-fnref), notes en fin de corps (zn-footnotes).
  function footnotes() {
    const notes = [...document.querySelectorAll(".document span.fn")];
    if (!notes.length) return;
    const ol = document.createElement("ol"); ol.className = "zn-footnotes";
    notes.forEach((n, i) => {
      const k = i + 1, li = document.createElement("li");
      li.id = "note-" + k; li.innerHTML = n.innerHTML;
      ol.append(li);
      const sup = document.createElement("sup"); sup.className = "zn-fnref"; sup.id = "appel-" + k;
      const a = document.createElement("a"); a.href = "#note-" + k; a.textContent = k;
      sup.append(a); n.replaceWith(sup);
    });
    (document.querySelector(".doc-body") || doc).append(ol);
  }

  // Contrôle : structure, débordements, et pour un document rédigé la part de texte rédigé.
  function check() {
    const issues = [];
    if (!doc) issues.push("pas de conteneur .document : partir d'un modèle de templates/");
    const h1 = document.querySelectorAll("h1");
    if (kind === "redige" || kind === "memo") {
      if (h1.length !== 1) issues.push(`${h1.length} titre(s) h1 : il en faut exactement un`);
    }
    if (kind === "redige") {
      if (!document.querySelector(".cover .zn-meta")) issues.push("page de garde sans ligne zn-meta (auteur · date · version)");
      if (!document.querySelector(".cover-title h1")) issues.push("le titre (h1) doit être dans .cover-title");
      if (!document.querySelector(".doc-main .doc-run")) issues.push("corps sans en-tête courant .doc-run (titre court, type) : voir le modèle");
      if (document.querySelector(".cover table")) issues.push("tableau dans la page de garde : les métadonnées s'écrivent en une ligne (zn-meta), l'historique va sous le sommaire");
    }
    if (kind === "letter" && !(document.querySelector(".letter-from") && document.querySelector(".letter-to"))) issues.push("lettre sans expéditeur (.letter-from) ou destinataire (.letter-to)");
    if (kind === "email" && !document.querySelector(".email-subject")) issues.push("email sans objet (.email-subject)");
    document.querySelectorAll(".cover, .toc-page, .doc-main, .document.letter, .document.memo, .document.email").forEach(sheet => {
      const right = sheet.getBoundingClientRect().right + 1;
      sheet.querySelectorAll("*").forEach(el => {
        if (el.closest("pre, .zn-table-wrap, svg, .zn-figure.wide")) return;
        const r = el.getBoundingClientRect();
        if (r.width && r.right > right) issues.push(`déborde de la feuille : <${el.tagName.toLowerCase()}> « ${el.textContent.trim().slice(0, 40)} »`);
      });
    });
    document.querySelectorAll("img").forEach(img => { if (!img.complete || !img.naturalWidth) issues.push("image non chargée : " + (img.getAttribute("src") || "").slice(0, 60)); });
    document.querySelectorAll(".document figure.zn-figure:not(:has(> figcaption))").forEach(() => issues.push("figure sans légende (figcaption)"));
    document.querySelectorAll(".zn-callout:not(:has(> .zn-callout-title))").forEach(el => issues.push("encadré sans titre (zn-callout-title) : " + el.textContent.trim().slice(0, 40)));
    document.querySelectorAll("a.ref").forEach(a => { if (!document.getElementById((a.getAttribute("href") || "").slice(1))) issues.push("renvoi vers un élément introuvable : " + a.getAttribute("href")); });
    if (kind === "redige") {
      const words = s => (s.match(/[\p{L}\p{N}]+/gu) || []).length;
      document.querySelectorAll(".doc-body > section").forEach(sec => {
        const h = sec.querySelector(":scope > h2");
        if (!h) return;
        const name = h.dataset.title || h.textContent.trim();
        const prose = [...sec.querySelectorAll(":scope > p, :scope > section > p, :scope > section > section > p")].map(p => words(p.textContent));
        const total = words(sec.textContent) - words(h.textContent);
        const proseWords = prose.reduce((a, b) => a + b, 0);
        if (proseWords < 60) issues.push(`section « ${name} » : moins de 60 mots de texte rédigé — un document s'écrit en paragraphes`);
        else if (total > 0 && proseWords / total < .5) issues.push(`section « ${name} » : plus de composants que de texte rédigé (${Math.round(100 * proseWords / total)} % de prose)`);
        const shortParas = prose.filter(n => n > 0 && n < 14).length;
        if (prose.length >= 3 && shortParas / prose.length > .6) issues.push(`section « ${name} » : paragraphes très courts, style télégraphique`);
      });
      if (!document.querySelector(".doc-body > section")) issues.push("le corps n'est pas découpé en <section> contenant chacune un h2 : voir le modèle");
    }
    const rep = document.createElement("script");
    rep.type = "application/json"; rep.id = "doc-report";
    rep.textContent = JSON.stringify({
      issues: [...new Set(issues)].slice(0, 40), height: html.scrollHeight,
      chrome: [Math.max(0, outerWidth - innerWidth), Math.max(0, outerHeight - innerHeight)]
    });
    document.body.append(rep);
  }

  // Bascule Clair / Sombre, à l'écran seulement : l'impression et le PDF sont toujours clairs.
  function modeToggle() {
    // Une image a son propre fond, en général blanc : elle garde le thème clair quand le reste passe en sombre.
    document.querySelectorAll(".zn-figure img, figure img").forEach(i => { if (!i.dataset.theme) i.dataset.theme = "light"; });
    if ("noToggle" in html.dataset || kind === "email" || /(^|-)(check|shot)($|-)/.test(hash)) return;
    const box = document.createElement("div");
    box.className = "mode-fab"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Mode d'affichage");
    const set = m => { html.dataset.mode = m; box.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.m === m))); };
    [["light", "Clair"], ["dark", "Sombre"]].forEach(([m, label]) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.dataset.m = m;
      b.addEventListener("click", () => set(m)); box.append(b);
    });
    document.body.append(box);
    set(html.dataset.mode === "dark" ? "dark" : "light");
  }

  function run() {
    if (kind === "redige") {
      footnotes();
      const heads = number();
      const lists = captions();
      refs(); toc(heads, lists);
    } else {
      footnotes(); captions(); refs();
    }
    if (window.ecritInit) window.ecritInit();
    modeToggle();
    if (/(^|-)check($|-)/.test(hash)) (document.fonts ? document.fonts.ready : Promise.resolve()).then(check);
  }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", run); else run();
})();
