/* ── Coloration syntaxique ───────────────────────────────────────────────────────
   Colore le code des blocs Zinc (<figure class="zn-code"> … <code data-lang="ts">) avec Prism (embarqué juste
   avant ce code, licence MIT). Les couleurs viennent des tokens --code-* de Zinc : elles suivent le mode sombre.
   Terminal (figure.zn-code-term, ou data-lang="console") : une ligne « $ commande » donne l'invite à l'accent et
   la commande en gras (colorée comme du bash) ; les autres lignes sont la sortie, en gris ; « ok » passe en vert.
   Chaque ligne de code devient un <span class="zn-line"> (retrait des lignes coupées : voir lines()).
   Langages : voir LANGS dans dstools.py. */
(() => {
  const ALIAS = { sh: "bash", shell: "bash", zsh: "bash", console: "bash", ps: "powershell", ps1: "powershell", pwsh: "powershell",
    js: "javascript", jsx: "javascript", ts: "typescript", tsx: "typescript", py: "python", yml: "yaml", md: "markdown",
    html: "markup", xml: "markup", svg: "markup", dockerfile: "docker", rs: "rust", golang: "go", text: null, txt: null };
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  function color(text, grammar, lang) {
    return grammar ? window.Prism.highlight(text, grammar, lang) : esc(text);
  }
  function terminal(text, grammar, lang) {
    return text.split("\n").map(line => {
      const m = /^(\s*)([$>#]|PS>)( .*)?$/.exec(line);
      if (m) return m[1] + '<span class="tok-prompt">' + esc(m[2]) + "</span>" +
        (m[3] ? ' <span class="tok-cmd">' + color(m[3].slice(1), grammar, lang) + "</span>" : "");
      if (!line.trim()) return line;
      return '<span class="tok-out">' + esc(line).replace(/\b(ok|OK|réussi|done)\b/g, '<span class="tok-ok">$1</span>') + "</span>";
    }).join("\n");
  }
  /* Une ligne = un <span class="zn-line"> (saut de ligne compris, donc copier-coller intact). Les balises de
     coloration ouvertes sont refermées à chaque saut puis rouvertes : sur écran étroit et à l'impression, une
     ligne trop longue revient à la ligne avec un retrait (zinc.css), sans casser la coloration. */
  function lines(el) {
    if (el.dataset.lines) return;
    const stack = [];
    let out = '<span class="zn-line">';
    for (const [, tag, text] of el.innerHTML.matchAll(/(<[^>]+>)|([^<]+)/g)) {
      if (tag) {
        if (tag.startsWith("</")) stack.pop();
        else if (!tag.endsWith("/>")) stack.push(tag);
        out += tag;
        continue;
      }
      const parts = text.split("\n");
      parts.forEach((part, i) => {
        if (i > 0) out += "\n" + "</span>".repeat(stack.length) + '</span><span class="zn-line">' + stack.join("");
        out += part;
      });
    }
    // Un saut de ligne final n'ouvre pas de ligne vide : la ligne précédente a déjà tout refermé.
    const tail = /<span class="zn-line">(?:<[^>]+>)*$/;
    el.innerHTML = tail.test(out) ? out.replace(tail, "") : out + "</span>".repeat(stack.length) + "</span>";
    el.dataset.lines = "1";
  }
  function run() {
    if (window.Prism && window.Prism.languages) {
      document.querySelectorAll("code[data-lang], pre[data-lang]").forEach(el => {
        if (el.dataset.highlighted || el.querySelector("span")) return;
        const raw = el.dataset.lang.toLowerCase();
        let lang = raw in ALIAS ? ALIAS[raw] : raw;
        const grammar = lang && window.Prism.languages[lang];
        const term = raw === "console" || !!el.closest(".zn-code-term");
        if (!grammar && !term) return;
        el.innerHTML = term ? terminal(el.textContent, grammar, lang) : color(el.textContent, grammar, lang);
        el.dataset.highlighted = "1";
      });
    }
    document.querySelectorAll(":is(.zn-code, .zn-codetabs) pre > code, :is(.zn-code, .zn-codetabs) pre:not(:has(> code))").forEach(lines);
  }
  window.dsHighlight = run;
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", run); else run();
})();
