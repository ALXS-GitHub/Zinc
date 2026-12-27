<!-- Zinc · Écrit 1.4.0 — copie générée par scripts/build-plugin.ts du dépôt Zinc. NE PAS MODIFIER : changer le dépôt (tokens.json, src/, scripts/skills/), puis bun run ecrit && bun run plugin -->

# Catalogue des classes — Zinc · Écrit

Le HTML exact des composants de l'écrit. Source : dépôt Zinc (`src/styles/components.css`, `src/ecrit/ecrit.css`) ; ce fichier est copié tel quel dans les skills. Une classe absente de ce catalogue, ou de la référence propre au skill, n'existe pas : en inventer une se fait avec les tokens (voir « Créer un composant »).

Le contenu est dans un conteneur `.zn-prose` (posé par les modèles des skills). Les éléments simples (`h1`–`h4`, `p`, `ul`, `ol`, `blockquote`, `code`, `kbd`, `a`) y sont stylés sans classe.

## Options

Sur `<html>` ou sur n'importe quel bloc :

| Attribut | Effet |
| --- | --- |
| `data-tone="epure"` | les touches d'accent passent au gris (sauf l'étiquette de section) |
| `data-numbering="simple"` | numéros de titre sans étiquette : « 4. » |
| `data-theme="dark"` / `"light"` | un bloc dans l'autre mode (écran seulement) |

Sur `<html>` seulement : `data-style="net|tempere|silent|autocollant|trame|atelier|gazette|croquis|surligneur"` (un autre style que Panneau, sur demande : voir `styles.md` ; Surligneur va avec `data-neutral="chaud"`), `data-mode="dark|light"` (forcer le mode), `data-accent="teal|bleu|violet|vert|rose|graphite"` (autre accent), `data-neutral="pur|chaud"` (autre neutre).

## En-tête

```html
<p class="zn-kicker"><b>Explication</b> · Zorg · Sécurité</p>
<h1>Comment Zorg vérifie chaque requête</h1>
<p class="zn-lead">Quatre portes d'entrée, un seul gardien : la base décide de tout.</p>
<p class="zn-meta"><b>Postgres et RLS</b><span>22 tables</span><span>4 min de lecture</span><span>mis à jour le 30 novembre 2026</span></p>
```

Métadonnées : toujours cette ligne (les `·` sont ajoutés), jamais une rangée de cases.

## Titres

```html
<h2><span class="zn-num">4</span>Sauvegarde et restauration</h2>
<h3><span class="zn-num">4.1</span>Ce qui est sauvegardé</h3>
<h4>Pourquoi un export logique</h4>
```

Sans numéro : `<h2>Les commandes</h2>` (doc-site). Numéro simple : `data-numbering="simple"` sur un ancêtre (le point est ajouté).

## Texte

| Élément | HTML |
| --- | --- |
| Code en ligne · touche | `<code>zorg add</code>` · `<kbd>Ctrl</kbd> <kbd>K</kbd>` |
| Lien, renvoi | `<a href="#s-4-2">section 4.2</a>` (souligné à l'accent) |
| Appel de note | `Supabase<sup class="zn-fnref">1</sup>` |
| Notes | `<ol class="zn-footnotes"><li>Avec age, en chiffrement asymétrique.</li></ol>` |
| Liste numérotée | `<ol><li><b>Passer en maintenance.</b> L'application refuse alors toute écriture.</li></ol>` |
| Définitions | `<dl class="zn-defs"><dt>RPO</dt><dd>perte de données maximale acceptée</dd></dl>` |

```html
<blockquote>
  <p>La restauration a pris douze minutes, dont huit pour télécharger l'archive.</p>
  <footer>Journal d'incident, 12 novembre 2026</footer>
</blockquote>
```

## Encadrés

Un ton : `zn-callout-note` (l'accent), `-tip` (conseil, vert), `-warning` (attention, orange), `-danger` (important, rouge), `-info` (bleu). Titre court et obligatoire. Ajouter `zn-callout-band` pour un encadré long (titre dans une bande, texte sur fond clair).

```html
<div class="zn-callout zn-callout-note"><span class="zn-callout-title">Note</span><p>Chaque projet définit ses propres statuts.</p></div>
<div class="zn-callout zn-callout-warning zn-callout-band"><span class="zn-callout-title">Attention</span><p>…</p><p>…</p></div>
```

## Badges, chips, tags

- **Badge** — un mot coloré dans un texte, un tableau, une liste. Ton : `zn-badge-accent`, `-success`, `-warning`, `-danger`, `-info`, ou neutre sans classe.
- **Chip** — l'état d'un objet dans une interface (pilule avec point) : `zn-chip-open`, `-progress`, `-done`, `-blocked`.
- **Tag** — classe, ne signale rien.

```html
<span class="zn-badge zn-badge-success">Stable</span> <span class="zn-badge zn-badge-accent">Bêta</span> <span class="zn-badge">v1.2</span>
<span class="zn-chip zn-chip-progress">En cours</span>
<span class="zn-tag">postgres</span>
```

## Code et terminal

```html
<figure class="zn-code">
  <figcaption class="zn-code-bar"><span>lib/backup.ts</span><span class="zn-code-lang">ts</span></figcaption>
  <pre><code>…</code></pre>
</figure>

<figure class="zn-code zn-code-term">
  <figcaption class="zn-code-bar"><span>Terminal</span><span class="zn-code-lang">bash</span></figcaption>
  <pre><code><span class="tok-prompt">$</span> <span class="tok-cmd">zorg backup list --last 2</span>
<span class="tok-out">2026-11-30T14:05   38,2 Mo</span>   <span class="tok-ok">ok</span></code></pre>
</figure>
```

Coloration à la main : `tok-k` mot-clé, `tok-s` chaîne, `tok-n` nombre, `tok-f` fonction ou option, `tok-t` type ou clé, `tok-c` commentaire ; terminal : `tok-prompt`, `tok-cmd`, `tok-out`, `tok-ok`. Les classes Prism (`.token.keyword`…) sont aussi colorées. Échapper `<` et `>`. Les skills découpent ensuite chaque ligne dans un `<span class="zn-line">` : sur écran étroit et à l'impression, une ligne trop longue revient à la ligne avec un retrait.

Plusieurs variantes d'un même code, en onglets (le changement d'onglet est fourni par le skill) :

```html
<div class="zn-codetabs">
  <div class="zn-codetabs-list" role="tablist"><button role="tab" aria-selected="true">Règle restrictive</button><button role="tab" aria-selected="false">Liste blanche</button></div>
  <div role="tabpanel"><pre><code>…</code></pre></div>
  <div role="tabpanel" hidden><pre><code>…</code></pre></div>
</div>
```

## Tableaux

```html
<table class="zn-table">
  <caption><span class="zn-caption-num">Tableau 4.</span>Fréquence et rétention des sauvegardes</caption>
  <thead><tr><th>Ensemble</th><th>Fréquence</th><th class="num">Taille</th></tr></thead>
  <tbody>
    <tr><td>Base Postgres</td><td>toutes les heures</td><td class="num">38 Mo</td></tr>
    <tr class="is-current"><td class="ref">ZORG-24</td><td>…</td><td class="num">2,5</td></tr>
  </tbody>
  <tfoot><tr><td>Total</td><td></td><td class="num">39 Mo</td></tr></tfoot>
</table>
```

- **Panneau** (par défaut) : cadre à 8 px, en-tête teinté. `tr.is-current` : ligne en cours. `tfoot` ou `tr.is-total` : total.
- **Filets** (`zn-table zn-table-rules`) : comptes et montants, sans cadre, filets d'accent sous l'en-tête et en bas.
- `th.num` / `td.num` : nombres à droite, chiffres alignés. `td.ref` : référence en mono (`ZORG-24`).
- Tableau large : l'envelopper dans `<div class="zn-table-wrap">`.

## Figures et légendes

```html
<figure class="zn-figure">
  <img src="…" alt="…">
  <figcaption class="zn-caption"><span class="zn-caption-num">Figure 3.</span>Chemin d'une sauvegarde horaire</figcaption>
</figure>
```

Un tableau est légendé au-dessus (`caption`), une figure en dessous.

## Chiffres clés

```html
<p class="zn-figures"><span><b>22</b>tables protégées</span><span><b>3</b>contrôles par requête</span><span><b>0</b>serveur applicatif</span></p>
```

Deux à quatre chiffres, en ligne sous un filet. Jamais dans des cases.

## Formules (MathML)

```html
<p>La copie horaire pèse environ <math><msub><mi>s</mi><mi>h</mi></msub><mo>≈</mo><mn>38,2</mn></math> Mo.</p>
<div class="zn-formula"><math display="block"><mi>V</mi><mo>=</mo><mn>48</mn><msub><mi>s</mi><mi>h</mi></msub><mo>+</mo><mn>30</mn><msub><mi>s</mi><mi>j</mi></msub></math><span class="zn-formula-num">(1)</span></div>
<div class="zn-formula-box"><p class="zn-formula-title">Taille moyenne d'une copie</p><div class="zn-formula">…</div></div>
```

Une formule se cite comme un tableau : « (1) ».

## Étapes qui se déplient

```html
<div class="zn-steps">
  <details class="zn-step" open>
    <summary><span class="zn-step-num">1</span>Le client envoie son jeton<span class="zn-step-meta">supabase-js</span></summary>
    <div class="zn-step-body"><p>…</p></div>
  </details>
  <details class="zn-step"><summary><span class="zn-step-num">2</span>…</summary><div class="zn-step-body">…</div></details>
</div>
```

`zn-step-meta` (facultatif) : la fonction, la commande ou le fichier concerné.

## Schéma en cartes

Pour une idée simple dans une page : plusieurs sources vers une seule cible. Pour des zones, des flux nommés et une légende : un schéma du skill `diagrams`, au style du document (`--pour`).

```html
<div class="zn-flow">
  <div class="zn-flow-sources">
    <div class="zn-flow-item"><b>Application web</b>React · PWA</div>
    <div class="zn-flow-item"><b>CLI zorg</b>session de 30 jours</div>
  </div>
  <div class="zn-flow-target"><b>Postgres · Row Level Security</b>un seul point de contrôle</div>
</div>
```

## Graphiques

Séries `--series-1` à `--series-5` dans cet ordre, `--series-context` pour le contexte. Le texte reste à l'encre.

```html
<ul class="zn-legend"><li style="--c:var(--series-1)">Zorg</li><li style="--c:var(--series-2)">CortX</li></ul>

<div class="zn-bars">                                       <!-- barres classées, jauges ; --v entre 0 et 1 -->
  <div class="zn-bar" style="--v:1"><span class="zn-ref">tickets</span><span>412 Mo</span><span class="zn-bar-rail"></span></div>
  <div class="zn-bar is-over" style="--v:.82"><span>Appels de fonctions · 412 k sur 500</span><span>82 %</span><span class="zn-bar-rail"></span></div>
</div>

<div class="zn-split"><i style="--v:52;--c:var(--series-1)"></i><i style="--v:38;--c:var(--series-2)"></i></div>   <!-- répartition -->
```

Les graphiques suivent le style (contours, hachures, rails, police) : ne pas redéfinir ces formes.

Colonnes, courbes, aires, nuages : en SVG, `class="zn-chart"` (texte en `text-muted`, `.grid` et `.axis` déjà stylés), couleurs par `style="fill:var(--series-1)"` ou `stroke:var(--…)`. Barres de 18 px au plus, `rx="3"` ; traits de 2 px ; la période qui compte en `series-1`, les autres en `series-context`.

```html
<svg class="zn-chart" viewBox="0 0 420 170" role="img" aria-label="Volume des sauvegardes par mois">
  <g class="grid"><line x1="30" x2="420" y1="20" y2="20"/></g>
  <line class="axis" x1="30" x2="420" y1="150" y2="150"/>
  <rect x="50" y="70" width="18" height="80" rx="3" style="fill:var(--series-context)"/>
  <rect x="375" y="14" width="18" height="136" rx="3" style="fill:var(--series-1)"/>
</svg>
```

## Créer un composant

Si rien ne convient, en créer un dans la feuille du document (ou du skill) avec **les tokens seulement** :

- couleurs : `--surface`, `--surface-subtle`, `--surface-muted`, `--border`, `--border-strong`, `--text`, `--text-soft`, `--text-muted`, `--text-faint` ; accent : `--accent`, `--on-accent`, `--accent-mark`, `--accent-text`, `--accent-tint`, `--accent-line`, `--accent-ink` ; tons : `--success-tint|line|ink`, `--warning-…`, `--danger-…`, `--info-…` ;
- coins : `--radius-xs` (4), `--radius-sm` (6), `--radius-md` (8), `--radius-lg` (12) ; espaces `--space-1` à `--space-8` ;
- polices : `--font-sans`, `--font-mono` ; tailles `--type-doc-body-size`, `--type-doc-small-size`, `--type-label-size`, `--type-eyebrow-size`.

Aucune couleur écrite en dur : le composant suit alors l'accent, l'épuré, le sombre et l'impression. Un composant qui revient souvent rejoint le dépôt Zinc.
