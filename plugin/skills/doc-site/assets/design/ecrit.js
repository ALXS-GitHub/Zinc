/* Zinc · Écrit 0.2.0 — copie générée par scripts/build-plugin.ts du dépôt Zinc. NE PAS MODIFIER : changer le dépôt (tokens.json, src/, scripts/skills/), puis bun run ecrit && bun run plugin */
/* ── Comportements communs des composants Zinc · Écrit ───────────────────────────────
   Embarqué par les skills documents, pages et doc-site (avec highlight.js), avant le moteur propre au skill.
   - Onglets de code (.zn-codetabs) : un clic ou les flèches changent de panneau ; à l'impression, tous les
     panneaux sont visibles, chacun sous le nom de son onglet.
   - Étapes (.zn-step) : toutes ouvertes à l'impression, refermées comme avant ensuite.
   Aucune couleur ni mesure ici : le style est dans zinc.css. */
(() => {
  function tabs(root) {
    if (root.dataset.ready) return;
    root.dataset.ready = "1";
    const buttons = [...root.querySelectorAll(":scope > .zn-codetabs-list > button")];
    const panels = [...root.querySelectorAll(':scope > [role="tabpanel"]')];
    const select = i => {
      buttons.forEach((b, j) => { b.setAttribute("aria-selected", String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      panels.forEach((p, j) => { p.hidden = i !== j; });
    };
    buttons.forEach((b, i) => {
      if (panels[i]) panels[i].dataset.tab = b.textContent.trim();
      b.addEventListener("click", () => select(i));
      b.addEventListener("keydown", e => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const k = (i + d + buttons.length) % buttons.length;
        select(k);
        buttons[k].focus();
      });
    });
    const first = Math.max(0, buttons.findIndex(b => b.getAttribute("aria-selected") === "true"));
    select(first);
  }
  let reopened = [];
  addEventListener("beforeprint", () => {
    reopened = [...document.querySelectorAll("details.zn-step:not([open])")];
    reopened.forEach(d => { d.open = true; });
    document.querySelectorAll('.zn-codetabs > [role="tabpanel"]').forEach(p => { p.dataset.wasHidden = p.hidden ? "1" : ""; p.hidden = false; });
  });
  addEventListener("afterprint", () => {
    reopened.forEach(d => { d.open = false; });
    document.querySelectorAll('.zn-codetabs > [role="tabpanel"]').forEach(p => { p.hidden = p.dataset.wasHidden === "1"; });
  });
  function run() { document.querySelectorAll(".zn-codetabs").forEach(tabs); }
  window.ecritInit = run;
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", run); else run();
})();
