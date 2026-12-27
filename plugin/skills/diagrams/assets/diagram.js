/* ── diagrams · moteur ── ───────────────────────────────────────────────────────
   Source unique : assets/diagram.js (réinjecté par scripts/sync.py). Ne pas modifier dans un schéma.

   LINKS = [ ["source", "cible", { options }], … ]   source/cible = id d'un bloc, d'un groupe ou d'une boîte, ou point [x, y]
     from / to      côté d’ancrage "l" | "r" | "t" | "b" (sinon déduit du sens data-flow)
     fromAt / toAt  position le long du côté, 0..1 (défaut .5) : écarter plusieurs liens d’un même côté
     at             position du coude entre les deux blocs, 0..1 (défaut .5). Même `at` = bus commun
     via            points de passage [[x, y], …] ; x / y = nombre ou "id.l|r|t|b|cx|cy±n"
     detour         écart (px) d’un lien en U (même côté des deux blocs) ou d’un retour en arrière (défaut 28)
     straight       trait direct (sans coude), ancré sur le bord des blocs
     label, labelAt, labelDx, labelDy   libellé ("\\n" = retour à la ligne), position 0..1 le long du lien, décalage px
     labelSide      "above" | "below" | "left" | "right" : côté du trait (par défaut : au-dessus d'un tronçon horizontal, à droite d'un vertical)
     step           numéro d’étape (pastille pleine), seul ou devant le libellé
     dash / dot     pointillé          accent   couleur de l’accent (marque), plus épais
     color          "accent" | "blue" | "green" | "teal" | "violet" | "amber" | "rose" | "gray" | "black" (tokens Zinc, --dg-*)
     width          épaisseur          both     flèche aux deux bouts          plain   sans flèche
   LEGEND = { blocks: { blue: "…", dashed: "…" }, line: "…", accent: "…", links: { rose: "…" }, dash: "…" }   (facultatif)
   Diagnostics : bandeau rouge (id introuvable) + rapport #diagram-report lu par scripts/render.py.
   URL : #figure (schéma seul, pour un livrable) · #grid (quadrillage de coordonnées) · #dark / #light (mode forcé).
   Style : Panneau en S1J par défaut ; <html data-style="trame"> pour un autre style de Zinc (sa feuille règle aussi les
   liens : --dg-arrow, --dg-arrow-size, --dg-elbow, --dg-hand) ; <html data-schema="sj"> pour lire de loin. */
(function () {
  "use strict";
  const root = document.querySelector(".diagram");
  if (!root) return;
  const html = document.documentElement, ASSETS = window.DIAGRAM_ASSETS || {}, hash = location.hash;
  if (/figure/.test(hash)) html.classList.add("figure");
  if (/dark/.test(hash)) html.dataset.mode = "dark";
  if (/light/.test(hash)) html.dataset.mode = "light";
  const NS = "http://www.w3.org/2000/svg", GAP = 2, PALETTE = ["accent", "blue", "green", "teal", "violet", "amber", "rose", "gray", "black"];
  // Réglages de trait posés par le style (styles/<id>/schema.css) : pointe, taille de pointe, arrondi des coudes, tracé à la main.
  const look = (name, fallback) => getComputedStyle(root).getPropertyValue(name).trim() || fallback;
  let svg = root.querySelector("svg.wires");
  if (!svg) { svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "wires"); root.appendChild(svg); }
  const flow = root.dataset.flow || "lr";
  const elbow = () => +(root.dataset.radius || parseFloat(look("--dg-elbow", "3")));   // arrondi des coudes
  const links = () => (typeof LINKS !== "undefined" && LINKS) || [];
  const legendCfg = () => (typeof LEGEND !== "undefined" && LEGEND) || {};

  /* ── Ressources : embarquées par render.py (hors ligne), sinon chargées depuis les CDN ── */
  function loadFont() {
    if (ASSETS.fontFaces) {   // Hanken Grotesk et JetBrains Mono, embarquées par render.py
      const st = document.createElement("style");
      st.textContent = ASSETS.fontFaces;
      document.head.appendChild(st);
    } else {
      const l = document.createElement("link");
      l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:ital,wght@0,400..800;1,400..800&family=JetBrains+Mono:wght@400..700&display=swap";
      document.head.appendChild(l);
    }
  }
  const ICON_ATTR = `xmlns="${NS}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
  function logoUrl(key) {
    const [src, name, variant] = key.split(":");
    if (src === "si") return `https://cdn.simpleicons.org/${name}${variant ? "/" + variant : ""}`;
    if (src === "devicon") return `https://cdn.jsdelivr.net/npm/devicon@2.17.0/icons/${name}/${name}-${variant || "original"}.svg`;
    return key;
  }
  function hydrate() {
    let missing = false;
    document.querySelectorAll("i[data-lucide]").forEach(el => {
      const inner = ASSETS.icons && ASSETS.icons[el.dataset.lucide];
      if (inner) el.outerHTML = `<svg ${ICON_ATTR} data-icon="${el.dataset.lucide}">${inner}</svg>`; else missing = true;
    });
    if (missing) {
      if (window.lucide) window.lucide.createIcons();
      else if (!ASSETS.icons) {
        const s = document.createElement("script");
        s.src = "https://cdn.jsdelivr.net/npm/lucide@0.460.0/dist/umd/lucide.min.js";
        s.onload = () => { window.lucide.createIcons(); draw(); };
        document.head.appendChild(s);
      }
    }
    document.querySelectorAll("img[data-logo]").forEach(img => {
      img.alt = img.alt || "";
      img.addEventListener("load", draw);
      img.src = (ASSETS.logos && ASSETS.logos[img.dataset.logo]) || logoUrl(img.dataset.logo);
      if ((ASSETS.logoDark || []).includes(img.dataset.logo)) img.classList.add("logo-dark");
    });
    document.querySelectorAll(".node[data-step]").forEach(n => {
      if (!n.querySelector(":scope > .stepno")) n.insertAdjacentHTML("beforeend", `<span class="stepno">${n.dataset.step}</span>`);
    });
  }

  /* ── Géométrie ── */
  const horiz = s => s === "l" || s === "r";
  const near = (u, v) => Math.abs(u - v) < 1.5;
  const f1 = v => Math.round(v * 10) / 10;
  function rectOf(el) {
    const o = root.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top };
  }
  function box(ref) {
    if (Array.isArray(ref)) { const x = coord(ref[0]), y = coord(ref[1]); return { l: x, r: x, t: y, b: y, cx: x, cy: y, point: true }; }
    const n = document.getElementById(ref);
    if (!n || !root.contains(n)) throw new Error(`bloc introuvable : « ${ref} »`);
    const q = rectOf(n);
    q.cx = (q.l + q.r) / 2; q.cy = (q.t + q.b) / 2; q.el = n;
    if (n.classList.contains("tile")) { // tuile : ancrée sur l’icône, et sous le texte en bas
      const t = rectOf(n.querySelector(".ico"));
      return { l: t.l, r: t.r, t: t.t, b: q.b + 5, cx: (t.l + t.r) / 2, cy: (t.t + t.b) / 2, el: n };
    }
    return q;
  }
  function coord(v) {
    if (typeof v === "number") return v;
    const m = /^([\w-]+)\.(l|r|t|b|cx|cy)\s*([+-]\s*\d+(?:\.\d+)?)?$/.exec(String(v).trim());
    if (!m) throw new Error(`coordonnée invalide : « ${v} »`);
    return box(m[1])[m[2]] + (m[3] ? parseFloat(m[3].replace(/\s/g, "")) : 0);
  }
  function autoSides(a, b) {
    if (!a.point && !b.point) { // l'un au-dessus de l'autre (même partiellement) → vertical ; côte à côte → horizontal
      const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l), oy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (ox > 12 && oy <= 0) return a.cy < b.cy ? ["b", "t"] : ["t", "b"];
      if (oy > 12 && ox <= 0) return a.cx < b.cx ? ["r", "l"] : ["l", "r"];
    }
    if (flow === "tb") {
      if (Math.abs(a.cy - b.cy) < 8) return a.cx < b.cx ? ["r", "l"] : ["l", "r"];
      return a.cy < b.cy ? ["b", "t"] : ["t", "b"];
    }
    if (Math.abs(a.cx - b.cx) < 8) return a.cy < b.cy ? ["b", "t"] : ["t", "b"];
    return a.cx < b.cx ? ["r", "l"] : ["l", "r"];
  }
  function anchor(bx, s, gap, t) {
    if (bx.point) return [bx.cx, bx.cy];
    const mid = t == null || t === .5, x = mid ? bx.cx : bx.l + (bx.r - bx.l) * t, y = mid ? bx.cy : bx.t + (bx.b - bx.t) * t;
    return { l: [bx.l - gap, y], r: [bx.r + gap, y], t: [x, bx.t - gap], b: [x, bx.b + gap] }[s];
  }
  function edgePoint(bx, tx, ty, gap) { // point du bord de bx sur la droite centre → (tx, ty)
    if (bx.point) return [bx.cx, bx.cy];
    const dx = tx - bx.cx, dy = ty - bx.cy, hw = (bx.r - bx.l) / 2 + gap, hh = (bx.b - bx.t) / 2 + gap;
    const k = bx.el && bx.el.classList.contains("decision")
      ? 1 / (Math.abs(dx) / hw + Math.abs(dy) / hh || 1)
      : Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
    return [bx.cx + dx * k, bx.cy + dy * k];
  }

  /* ── Tracé : liste de points orthogonaux, puis coins arrondis ── */
  function orth(pts, s1, s2) {
    const out = [pts[0]];
    let h = horiz(s1);
    for (let i = 1; i < pts.length; i++) {
      const a = out[out.length - 1], b = pts[i];
      if (!near(a[0], b[0]) && !near(a[1], b[1])) {
        const hh = i === pts.length - 1 ? !horiz(s2) : h;
        out.push(hh ? [b[0], a[1]] : [a[0], b[1]]);
        h = hh;
      } else h = !near(a[1], b[1]);
      out.push(b);
    }
    return out;
  }
  function routePts(p1, s1, p2, s2, o, A, B) {
    const [x1, y1] = p1, [x2, y2] = p2, at = o.at ?? .5, d = o.detour ?? 28;
    if (o.via) return orth([p1, ...o.via.map(v => [coord(v[0]), coord(v[1])]), p2], s1, s2);
    if (s1 === s2) { // lien en U
      if (s1 === "b") { const y = Math.max(A.b, B.b) + d; return [p1, [x1, y], [x2, y], p2]; }
      if (s1 === "t") { const y = Math.min(A.t, B.t) - d; return [p1, [x1, y], [x2, y], p2]; }
      const x = s1 === "r" ? Math.max(A.r, B.r) + d : Math.min(A.l, B.l) - d;
      return [p1, [x, y1], [x, y2], p2];
    }
    if (horiz(s1) && horiz(s2)) {
      if (s1 === "r" ? x2 >= x1 + 8 : x2 <= x1 - 8) {
        if (Math.abs(y1 - y2) < 3) return [p1, [x2, y1]];
        if (Math.abs(y1 - y2) < 10) o._skew = Math.round(Math.abs(y1 - y2));
        const mx = x1 + (x2 - x1) * at;
        return [p1, [mx, y1], [mx, y2], p2];
      }
      const sx = s1 === "r" ? 1 : -1, apart = A.b < B.t || B.b < A.t; // retour en arrière : contourner
      const my = apart ? (A.b < B.t ? (A.b + B.t) / 2 : (B.b + A.t) / 2) : Math.max(A.b, B.b) + d;
      return [p1, [x1 + sx * d, y1], [x1 + sx * d, my], [x2 - sx * d, my], [x2 - sx * d, y2], p2];
    }
    if (!horiz(s1) && !horiz(s2)) {
      if (s1 === "b" ? y2 >= y1 + 8 : y2 <= y1 - 8) {
        if (Math.abs(x1 - x2) < 3) return [p1, [x1, y2]];
        if (Math.abs(x1 - x2) < 10) o._skew = Math.round(Math.abs(x1 - x2));
        const my = y1 + (y2 - y1) * at;
        return [p1, [x1, my], [x2, my], p2];
      }
      const sy = s1 === "b" ? 1 : -1, apart = A.r < B.l || B.r < A.l;
      const mx = apart ? (A.r < B.l ? (A.r + B.l) / 2 : (B.r + A.l) / 2) : Math.max(A.r, B.r) + d;
      return [p1, [x1, y1 + sy * d], [mx, y1 + sy * d], [mx, y2 - sy * d], [x2, y2 - sy * d], p2];
    }
    return horiz(s1) ? [p1, [x2, y1], p2] : [p1, [x1, y2], p2];
  }
  function pathD(pts, both, R = elbow()) {
    const p = [];
    for (const q of pts) { const l = p[p.length - 1]; if (!l || !(near(l[0], q[0]) && near(l[1], q[1]))) p.push(q); }
    for (let i = p.length - 2; i > 0; i--) { // points alignés inutiles
      const a = p[i - 1], b = p[i], c = p[i + 1];
      if ((near(a[0], b[0]) && near(b[0], c[0])) || (near(a[1], b[1]) && near(b[1], c[1]))) p.splice(i, 1);
    }
    let d = `M${f1(p[0][0])},${f1(p[0][1])}`;
    for (let i = 1; i < p.length - 1; i++) {
      const a = p[i - 1], b = p[i], c = p[i + 1];
      const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
      // les segments d’extrémité gardent une partie droite pour la pointe de flèche
      const r = Math.max(0, Math.min(R, i === 1 ? l1 - (both ? 10 : 0) : l1 / 2, i === p.length - 2 ? l2 - 10 : l2 / 2));
      const q1 = [b[0] - (b[0] - a[0]) / l1 * r, b[1] - (b[1] - a[1]) / l1 * r];
      const q2 = [b[0] + (c[0] - b[0]) / l2 * r, b[1] + (c[1] - b[1]) / l2 * r];
      d += ` L${f1(q1[0])},${f1(q1[1])} Q${f1(b[0])},${f1(b[1])} ${f1(q2[0])},${f1(q2[1])}`;
    }
    const e = p[p.length - 1];
    return d + ` L${f1(e[0])},${f1(e[1])}`;
  }

  /* ── Dessin ── */
  function add(tag, attrs, parent = svg) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  }
  const colorOf = o => o.color ? (PALETTE.includes(o.color) ? `var(--dg-${o.color})` : o.color) : o.accent ? "var(--accent-mark)" : "var(--dg-edge)";
  let defs, markers;
  // Pointes : ouverte (défaut), pleine (SJ, styles à trait épais), effilee (cote de plan), main (feutre).
  const HEADS = {
    ouverte: c => ({ d: "M1.5,1.5 L8.5,5 L1.5,8.5", style: `fill:none;stroke:${c};stroke-width:1.4;stroke-linejoin:round;stroke-linecap:round` }),
    pleine: c => ({ d: "M1,1.5 L9,5 L1,8.5 z", style: `fill:${c}` }),
    effilee: c => ({ d: "M0,3.1 L9.5,5 L0,6.9 z", style: `fill:${c}` }),
    main: c => ({ d: "M1.2,1 Q5.4,3 8.8,5.1 Q4.6,6.4 1.9,9.2", style: `fill:none;stroke:${c};stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round` }),
  };
  function marker(color) {
    if (!markers.has(color)) {
      const size = parseFloat(look("--dg-arrow-size", "9"));
      const m = add("marker", { id: "ah" + markers.size, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: size, markerHeight: size,
        markerUnits: "userSpaceOnUse", orient: "auto-start-reverse" }, defs);
      add("path", (HEADS[look("--dg-arrow", "ouverte")] || HEADS.ouverte)(color), m);
      markers.set(color, m.id);
    }
    return `url(#${markers.get(color)})`;
  }
  // Tracé à la main (--dg-hand, écart en px) : le même chemin, avec un léger flottement, toujours le même pour un lien donné.
  function byHand(el, amp, seed) {
    const len = el.getTotalLength(), n = Math.max(2, Math.round(len / 26));
    let r = (seed + 1) * 9301 + 49297;
    const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280 - .5) * 2 * amp;
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = len * i / n, q = el.getPointAtLength(s), fixed = s < 9 || s > len - 12;
      p.push([q.x + (fixed ? 0 : rnd()), q.y + (fixed ? 0 : rnd())]);
    }
    const e = el.getPointAtLength(len), k = el.getPointAtLength(Math.max(0, len - 11));   // la pointe garde sa direction
    p.splice(-1, 1, [k.x, k.y]);
    let d = `M${f1(p[0][0])},${f1(p[0][1])}`;
    for (let i = 1; i < p.length - 1; i++) d += ` Q${f1(p[i][0])},${f1(p[i][1])} ${f1((p[i][0] + p[i + 1][0]) / 2)},${f1((p[i][1] + p[i + 1][1]) / 2)}`;
    el.setAttribute("d", `${d} L${f1(k.x)},${f1(k.y)} L${f1(e.x)},${f1(e.y)}`);
  }
  function label(L) { // texte nu : au-dessus d'un tronçon horizontal, à droite d'un tronçon vertical
    const len = L.el.getTotalLength(), s = len * L.at, p = L.el.getPointAtLength(s);
    const a = L.el.getPointAtLength(Math.max(0, s - 2)), b = L.el.getPointAtLength(Math.min(len, s + 2));
    const side = L.side || (Math.abs(b.y - a.y) > Math.abs(b.x - a.x) ? "right" : "above");
    const g = add("g", { class: "lbl" }), lines = L.text == null ? [] : String(L.text).split("\n"), n = lines.length, lh = parseFloat(look("--dg-label-size", "10.5")) * 1.19;
    let x = p.x + L.dx, y = p.y + L.dy, anchor = "middle";
    const off = L.step != null ? 13 : 6;
    if (L.step != null) {
      add("circle", { cx: p.x, cy: p.y, r: 8.5, style: `fill:${L.color};stroke:var(--surface);stroke-width:1.5` }, g);
      add("text", { x: p.x, y: p.y, class: "n", style: "text-anchor:middle" }, g).textContent = L.step;
    }
    let box = { l: p.x - 9, r: p.x + 9, t: p.y - 9, b: p.y + 9 };
    if (n) {
      if (side === "right") { x += off; anchor = "start"; }
      else if (side === "left") { x -= off; anchor = "end"; }
      else if (side === "below") y += off + n * lh / 2;
      else y -= off + n * lh / 2;
      const tx = add("text", { style: `text-anchor:${anchor}` }, g);
      lines.forEach((t, i) => { add("tspan", { x, y: y + (i - (n - 1) / 2) * lh }, tx).textContent = t; });
      const q = tx.getBBox();
      box = { l: q.x, r: q.x + q.width, t: q.y, b: q.y + q.height };
    }
    return Object.assign(box, { text: n ? lines.join(" ") : "étape " + L.step });
  }
  function draw() {
    svg.innerHTML = "";
    defs = add("defs", {}); markers = new Map();
    root.querySelector(".diagram-error")?.remove();
    const wires = [], labels = [], errors = [];
    links().forEach(([a, b, o = {}], i) => {
      try {
        const A = box(a), B = box(b), [d1, d2] = autoSides(A, B), s1 = o.from || d1, s2 = o.to || d2;
        let p1 = anchor(A, s1, 0, o.fromAt), p2 = anchor(B, s2, o.plain ? 0 : GAP, o.toAt);
        const isDec = x => x.el && x.el.classList.contains("decision");
        if (o.fromAt == null && o.toAt == null && !o.via && !o.straight && !A.point && !B.point && horiz(s1) === horiz(s2) && s1 !== s2 && !isDec(A) && !isDec(B)) {
          const k = horiz(s1) ? 1 : 0, lo = Math.max(k ? A.t : A.l, k ? B.t : B.l) + 12, hi = Math.min(k ? A.b : A.r, k ? B.b : B.r) - 12;
          const narrow = (k ? A.b - A.t <= B.b - B.t : A.r - A.l <= B.r - B.l) ? A : B, c = k ? narrow.cy : narrow.cx;
          // face à face : trait droit au centre du plus étroit, seulement si ce centre tombe en face de l'autre bloc
          if (!near(p1[k], p2[k]) && c >= lo && c <= hi) p1[k] = p2[k] = c;
        }
        const pts = o.straight
          ? [edgePoint(A, B.cx, B.cy, 0), edgePoint(B, A.cx, A.cy, o.plain ? 0 : GAP)]
          : routePts(p1, s1, p2, s2, o, A, B);
        const color = colorOf(o), m = o.plain ? null : marker(color);
        const el = add("path", {
          d: pathD(pts, o.both), class: "wire" + (o.dash ? " dash" : "") + (o.dot ? " dot" : ""),
          style: `stroke:${color}` + (o.width != null || o.accent ? `;stroke-width:${o.width ?? 2}` : ""),
          ...(m ? { "marker-end": m } : {}), ...(m && o.both ? { "marker-start": m } : {}),
        });
        const hand = parseFloat(look("--dg-hand", "0"));
        if (hand) byHand(el, hand, i);
        wires.push({ a, b, el, skew: o._skew, name: `${Array.isArray(a) ? "point" : a} → ${Array.isArray(b) ? "point" : b}` });
        delete o._skew;
        if (o.label != null || o.step != null) {
          labels.push({ text: o.label, step: o.step, color, wire: wires.length - 1, el, at: o.labelAt ?? .5, dx: o.labelDx || 0, dy: o.labelDy || 0, side: o.labelSide });
        }
      } catch (err) { errors.push(`lien n° ${i + 1} : ${err.message}`); console.error(err); }
    });
    const lrects = labels.map(L => Object.assign(label(L), { wire: L.wire }));
    if (errors.length) {
      const e = document.createElement("div");
      e.className = "diagram-error"; e.textContent = "Schéma : " + errors.join(" · ");
      root.appendChild(e);
    }
    if (/grid/.test(hash)) grid();
    lint(wires, lrects, errors);
  }
  function grid() {
    const W = root.scrollWidth, H = root.scrollHeight, g = add("g", {});
    for (let x = 0; x <= W; x += 50) {
      add("line", { x1: x, y1: 0, x2: x, y2: H, class: "gridline" }, g);
      if (x % 100 === 0) add("text", { x: x + 2, y: 9, class: "gridtxt" }, g).textContent = x;
    }
    for (let y = 0; y <= H; y += 50) {
      add("line", { x1: 0, y1: y, x2: W, y2: y, class: "gridline" }, g);
      if (y % 100 === 0 && y) add("text", { x: 2, y: y - 2, class: "gridtxt" }, g).textContent = y;
    }
  }
  function legend() {
    const el = document.querySelector(".legend[data-auto]");
    if (!el || el.dataset.done) return;
    el.dataset.done = "1";
    const L = legendCfg(), put = h => el.insertAdjacentHTML("beforeend", h);
    for (const k in L.blocks || {}) // clé = teinte et/ou forme : "blue", "amber dashed", "rose diamond"
      put(`<span class="${k.split(" ").map(w => PALETTE.includes(w) ? "k-" + w : w).join(" ")}"><i></i>${L.blocks[k]}</span>`);
    if (L.line) put(`<span><i class="l"></i>${L.line}</span>`);
    if (L.accent) put(`<span><i class="l a" style="--c:var(--accent-mark)"></i>${L.accent}</span>`);
    for (const k in L.links || {}) { // clé = couleur, + " dashed" éventuel : "green", "rose dashed"
      const [c, d] = k.split(" ");
      put(`<span><i class="l${d ? " d" : ""}" style="--c:${PALETTE.includes(c) ? `var(--dg-${c})` : c}"></i>${L.links[k]}</span>`);
    }
    if (L.dash) put(`<span><i class="l d"></i>${L.dash}</span>`);
  }

  /* ── Contrôle automatique : ce que la checklist demandait de vérifier à l’œil ── */
  function lint(wires, labels, errors) {
    const issues = errors.slice(), seen = new Set();
    const say = m => { if (!seen.has(m)) { seen.add(m); issues.push(m); } };
    const name = el => "« " + (el.id || (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 28)) + " »";
    const hit = (p, q, m = 0) => p.l < q.r - m && p.r > q.l + m && p.t < q.b - m && p.b > q.t + m;
    const solids = [...root.querySelectorAll(".node, .note, .code, .pill, .group-label, .lane-label, .phase")].map(el => ({ el, r: rectOf(el.classList.contains("tile") ? el.querySelector(".ico") : el), diamond: el.classList.contains("decision") }));
    const W = root.scrollWidth, H = root.scrollHeight;

    for (const w of wires) { // liens qui passent sous un bloc
      const len = w.el.getTotalLength();
      if (w.skew) say(`lien ${w.name} : blocs presque alignés (écart de ${w.skew} px) → les aligner pour un lien droit`);
      if (len < 12) say(`lien ${w.name} : trop court (${Math.round(len)} px), la flèche est illisible`);
      for (let s = 0; s <= len; s += 4) {
        const p = w.el.getPointAtLength(s);
        for (const n of solids) {
          const ends = n.el.id && (n.el.id === w.a || n.el.id === w.b);
          if (ends && (s < 8 || s > len - 8)) continue;
          if (p.x > n.r.l + 3 && p.x < n.r.r - 3 && p.y > n.r.t + 3 && p.y < n.r.b - 3 && (!n.diamond ||
              Math.abs(p.x - (n.r.l + n.r.r) / 2) / ((n.r.r - n.r.l) / 2 - 3) + Math.abs(p.y - (n.r.t + n.r.b) / 2) / ((n.r.b - n.r.t) / 2 - 3) < 1))
            say(ends ? `lien ${w.name} : repasse dans son propre bloc ${name(n.el)}` : `lien ${w.name} : traverse ${name(n.el)}`);
        }
      }
    }
    labels.forEach((L, i) => { // libellés
      const what = `libellé « ${L.text} » (${wires[L.wire].name})`;
      for (const n of solids) if (hit(L, n.r)) say(`${what} : chevauche ${name(n.el)}`);
      for (let j = i + 1; j < labels.length; j++) if (hit(L, labels[j])) say(`${what} : chevauche le libellé « ${labels[j].text} »`);
      wires.forEach((w, k) => { // un autre lien passe sous le libellé
        if (k === L.wire) return;
        const len = w.el.getTotalLength();
        for (let s = 0; s <= len; s += 4) { const p = w.el.getPointAtLength(s); if (p.x > L.l + 2 && p.x < L.r - 2 && p.y > L.t + 2 && p.y < L.b - 2) { say(`${what} : posé sur le lien ${w.name}`); break; } }
      });
    });
    const blocks = solids.filter(n => n.el.matches(".node, .note, .code"));
    blocks.forEach((n, i) => { // blocs
      for (let j = i + 1; j < blocks.length; j++) if (hit(n.r, blocks[j].r, 1) && !n.el.hasAttribute("data-over") && !blocks[j].el.hasAttribute("data-over")) say(`${name(n.el)} chevauche ${name(blocks[j].el)}`);
      if (n.r.l < -1 || n.r.t < -1 || n.r.r > W + 1 || n.r.b > H + 1) say(`${name(n.el)} sort du schéma (agrandir la largeur / hauteur de .diagram)`);
      // Le contenu, pas les décors qu'un style pose autour du bloc.
      const parts = n.el.matches(".node") ? [...n.el.children].filter(c => !c.matches(".badge, .stepno")) : [n.el];
      const edge = n.el.getBoundingClientRect();
      if (parts.some(c => (c.matches("div, pre") && c.scrollWidth > c.clientWidth + 1) || c.getBoundingClientRect().right > edge.right + 1)) say(`${name(n.el)} : contenu coupé en largeur`);
    });
    root.querySelectorAll(".node b, .node small").forEach(t => {
      const lh = parseFloat(getComputedStyle(t).lineHeight) || 18, node = t.closest(".node");
      if (t.getBoundingClientRect().height > lh * 1.6 && !node.classList.contains("wrap") && !node.classList.contains("decision") && !node.classList.contains("person") && !node.classList.contains("tile"))
        say(`${name(node)} : ${t.tagName === "B" ? "nom" : "sous-titre"} sur 2 lignes (raccourcir, élargir la colonne, ou <p> pour un texte long)`);
    });
    root.querySelectorAll(".node.decision").forEach(n => {
      const r = n.getBoundingClientRect(), t = Math.max(...[...n.querySelectorAll("b, small")].map(e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect().width; }), 0);
      if (t > r.width * .62) say(`${name(n)} : texte trop long pour le losange (3 mots max, ou élargir)`);
    });
    root.querySelectorAll("i[data-lucide]").forEach(i => say(`icône Lucide inconnue ou non chargée : « ${i.dataset.lucide} »`));
    document.querySelectorAll("img[data-logo]").forEach(i => { if (i.complete && !i.naturalWidth) say(`logo non chargé : « ${i.dataset.logo} »`); });

    const canvas = root.closest(".canvas"), cs = canvas ? getComputedStyle(canvas) : null, ps = getComputedStyle(document.querySelector(".page") || document.body);
    const need = Math.ceil(W + (cs ? parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) * 2 : 0) + parseFloat(ps.paddingLeft) + parseFloat(ps.paddingRight));
    const page = (document.querySelector(".page") || document.body).getBoundingClientRect();
    let out = document.getElementById("diagram-report");
    if (!out) { out = document.createElement("script"); out.type = "application/json"; out.id = "diagram-report"; document.body.appendChild(out); }
    out.textContent = JSON.stringify({ issues, need, height: Math.ceil(page.height), blocks: root.querySelectorAll(".node").length, links: wires.length, chrome: [Math.max(0, outerWidth - innerWidth), Math.max(0, outerHeight - innerHeight)] }).replace(/</g, "\\u003c");
    html.dataset.diagramIssues = issues.length;
    window.__diagram = { issues };
    if (issues.length) console.warn("Schéma — à corriger :\n- " + issues.join("\n- "));
  }

  loadFont(); hydrate(); legend();
  addEventListener("load", draw);
  addEventListener("resize", draw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  draw();
})();
