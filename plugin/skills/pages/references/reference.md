# Référence : ce qui est propre aux pages

Une page explicative se conçoit pour son sujet. Elle combine :

- les **composants communs** du style Zinc · Écrit, décrits avec leur HTML exact dans `references/catalogue.md` :
  surtitre, titre, chapeau, métadonnées, titres numérotés, encadrés, badges, chips, tags, code et terminal,
  onglets de code, tableaux, figures et légendes, chiffres clés, formules, étapes qui se déplient, schéma en
  cartes, graphiques simples ;
- les **outils propres aux pages**, ci-dessous : le cadre, le sommaire, la bascule de mode, et des outils
  interactifs (onglets de contenu, avant / après, filtres, questions, jalons, maquettes, verdict).

Ce qui manque s'invente dans `<style id="page-custom">` (et `<script id="page-script">`), avec les tokens de Zinc.

## Cadre

```html
<html lang="fr">                                   <!-- options : data-tone, data-numbering, data-accent (catalogue) -->
…
<div class="page">                                 <!-- mode de base : le panneau centré, sans sommaire -->
  <article class="page-main zn-prose">             <!-- le panneau ; zn-prose : le texte prend le style de l'écrit -->
    <header class="page-hero">…</header>           <!-- surtitre, h1, chapeau, métadonnées -->
    <div class="zn-callout zn-callout-note"><span class="zn-callout-title">En bref</span><p>…</p></div>
    <section><h2>…</h2> …</section>                <!-- une <section> par h2 -->
    <footer class="page-end"><span>Projet · page</span><span>JJ mois AAAA</span></footer>
  </article>
</div>
```

- **En-tête** : `p.zn-kicker` (type de page en gras, puis le sujet), `h1`, `p.zn-lead`, `p.zn-meta` (une ligne :
  `<b>…</b><span>…</span><span>…</span>`, les `·` sont ajoutés).
- **Numéros de section** : le moteur pose une étiquette `.zn-num` (1, 2, 3…) dans chaque `h2` de section.
  `.no-numbers` sur `.page-main` pour une page sans numéros ; `h2.unnumbered` pour une seule section. Avec
  `data-numbering="simple"` sur `<html>`, le numéro devient « 1. » sans étiquette.
- `p.section-lead` : la phrase d'ouverture d'une section (en gris, juste sous le `h2`).
- **Sommaire latéral** (élément en plus, pas le mode de base) : `<div class="page with-toc">` et, avant
  `.page-main`, `<aside class="page-toc"></aside>` (rempli avec les `h2` ; `data-depth="3"` pour les `h3`).
  Seulement si l'utilisateur le demande ou si la page est vraiment longue. Il disparaît sous 1000 px.
- `.page.wide` : panneau pleine largeur (tableau de bord, comparatif très large).
- Le moteur ajoute un bouton **Copier** dans la barre de chaque bloc de code `.zn-code`, et une bascule
  **Auto / Clair / Sombre** en haut à droite (`<html data-no-toggle>` pour la retirer).
- **Écran étroit** (sous 640 px) : le panneau prend toute la largeur, une colonne, titres plus petits.
  `.wide-only` : affiché seulement en large (et à l'impression) ; `.narrow-only` : seulement en étroit. Pour un
  schéma S1J et sa version en cartes `.zn-flow` (voir `examples/zorg-acces-donnees`).

## Code

Toujours dans un bloc du catalogue : `figure.zn-code` (barre avec le nom du fichier et le langage), `zn-code-term`
pour un terminal, ou `div.zn-codetabs` pour plusieurs variantes. La coloration se fait par
`<code data-lang="sql">` : `bash`, `console`, `powershell`, `javascript`/`js`, `typescript`/`ts`, `json`,
`python`, `sql`, `yaml`, `toml`, `ini`, `diff`, `markdown`, `html`, `css`, `rust`, `go`, `docker`, `text`.
Dans un terminal, une ligne `$ commande` donne l'invite et la commande ; les autres lignes sont la sortie.

## Outils interactifs

**Onglets de contenu** — comparer des contenus qui ne sont pas du code (pour du code : `.zn-codetabs`). Boutons
créés par le moteur, sur la même piste que les onglets de code.
```html
<div class="tabs">
  <section data-tab="Client web"><p>…</p></section>
  <section data-tab="CLI"><p>…</p></section>
</div>
```

**Avant / après** — deux états ou plus d'une même chose ; bascule segmentée créée par le moteur.
```html
<div class="compare"><div data-state="Aujourd'hui">…</div><div data-state="Avec le plan">…</div></div>
```
Pour montrer un rendu clair et un rendu sombre côte à côte : `data-theme="light"` et `data-theme="dark"` sur les
blocs (à l'écran seulement ; l'impression reste claire).

**Filtres** — des éléments à trier par critère ; boutons créés à partir des `data-tags` (`-` devient une espace).
```html
<div class="filterable" data-all-label="Toutes">
  <div data-tags="gratuit privé">…</div><div data-tags="payant">…</div>
</div>
```

**Questions en accordéon** — FAQ, objections ; une seule ouverte à la fois, « Q1 » ajouté par le moteur.
```html
<div class="accordion"><details open><summary>Question ?</summary><p>Réponse.</p></details></div>
```

Les **étapes qui se déplient** sont un composant commun : `.zn-steps` (catalogue). Le moteur pose le numéro
`.zn-step-num` s'il manque.

## Outils visuels

**Jalons** — un plan dans le temps ; `li.done` = atteint ; les mots-clés en tags.
```html
<ol class="milestones">
  <li><span class="when">Semaine 1</span><b>Titre</b><p>…</p><span class="tags"><span class="zn-tag">apps/web</span></span></li>
</ol>
```

**Verdict** — la conclusion ou la décision à prendre, en teinte d'accent ; `data-label` (« Recommandation »,
« À décider »…), sinon « Verdict ».
```html
<div class="verdict" data-label="Recommandation"><p><strong>L'option retenue.</strong> Pourquoi.</p></div>
```

**Panneau** — un cadre neutre pour isoler une démo ou un dessin (`.panel.soft` : fond `surface-subtle`). Pour un
schéma ou un graphique légendé, préférer `figure.zn-figure` avec `figcaption.zn-caption`.

**Maquettes** — `<div class="mock" data-title="App — Écran"><div class="mock-body">…</div></div>` (fenêtre) ;
`<div class="phone"><div class="screen">…</div></div>` (téléphone).

**Mise en page** — `.split` (deux colonnes), `.grid-3` (trois colonnes) ; une colonne sous 640 px.

Les **chiffres clés** sont le composant commun `.zn-figures` (en ligne, jamais en cases) ; les tableaux sont
`table.zn-table` (le contrôle refuse un tableau sans cette classe), avec des badges `zn-badge` pour les niveaux.

## Sur mesure

**Les outils ci-dessus ne sont pas une liste fermée.** Tout élément adapté à la demande — simulateur, carte
cliquable, frise, graphique SVG, quiz, tableau triable, animation explicative… — peut être créé pour la page,
même s'il n'apparaît dans aucun exemple. Seule règle : ses couleurs, polices et coins passent par les tokens de
Zinc, pour suivre l'accent, l'épuré, le sombre et l'impression.

```html
<style id="page-custom">
  .opt { padding: 16px 18px; border: 1px solid var(--border); border-radius: var(--radius-md); background: var(--surface-subtle); }
  .opt.pick { border-color: var(--accent-line); background: var(--accent-tint); }   /* couleurs : tokens seulement */
</style>
…
<script id="page-script">
(() => { /* comportement propre à la page */ })();
</script>
```

- Tokens utiles : `--surface`, `--surface-subtle`, `--surface-muted`, `--border`, `--border-strong`, `--text`,
  `--text-soft`, `--text-muted`, `--text-faint` ; accent `--accent`, `--accent-mark`, `--accent-text`,
  `--accent-tint`, `--accent-line`, `--accent-ink` ; tons `--success-ink|tint|line`, `--warning-…`, `--danger-…`,
  `--info-…` ; séries `--series-1` à `--series-5`, `--series-context` ; coins `--radius-xs|sm|md|lg` ; polices
  `--font-sans`, `--font-mono`.
- Les classes de `page-custom` sont reconnues par le contrôle ; une couleur écrite en dur y est refusée.
- Un schéma dessiné à la main en SVG prend ses couleurs dans des classes (`fill: var(--surface)`,
  `stroke: var(--text-soft)`, bloc mis en avant en `var(--accent-tint)` et `var(--accent-ink)`) et sa police en
  `var(--font-sans)` : il suit alors le thème et le sombre, mais pas
  les formes du style. Pour un schéma d'architecture complet, utiliser plutôt
  le skill `diagrams` (`render.py --pour <page>`) dans une `figure.zn-figure`.
- Le JS d'une page reste dans une fonction immédiate, sans variable globale.
