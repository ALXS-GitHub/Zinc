# Référence des slides — Zinc · Écrit

Le HTML exact de chaque mise en page. Mises en page : `assets/slides.css` ; composants agrandis : `references/catalogue.md`
(le même catalogue que `documents`, `pages` et `doc-site`). Une classe absente des deux n'existe pas : en créer une se
fait dans `<style id="deck-custom">`, avec les tokens seulement.

## Le cadre

```html
<html lang="fr" data-mode="light">            <!-- clair, même sur un appareil en mode sombre -->
…
<main class="deck" data-title="Kit de démarrage">   <!-- data-title : le titre court du pied de chaque slide -->
  <section class="sl"> <div class="sl-panel"> … </div> <aside class="sl-notes">…</aside> </section>
  …
</main>
```

- Une slide fait **1920 × 1080** : c'est la page d'un document à l'échelle 2. Le panneau (`.sl-panel`) est posé sur le
  fond, coins de 24 px, marges intérieures de 96 px en haut et 120 px sur les côtés.
- **Le pied est posé tout seul** : titre du deck, étiquette et nom de la partie (tirés de `.sl-eyebrow`, ou de
  `data-part="…"` sur la slide), numéro « 07 / 92 ». Pas de pied sur la couverture et la fin.
- **Notes de l'orateur** : `<aside class="sl-notes">` après le panneau. Cachées, sauf dans la vue `#notes`.
- **Rien sous 24 px** : le contrôle le vérifie, composants agrandis compris.

## En-tête d'une slide

```html
<p class="sl-eyebrow"><span class="sl-tag">01</span>Les bases</p>   <!-- étiquette d'accent + nom de la partie -->
<h2>Avancer par petits pas</h2>                                     <!-- 68 px, une ligne de préférence -->
<p class="sl-lead">Une demande, un résultat à tester, puis la suivante.</p>   <!-- facultatif, une phrase -->
<div class="sl-body"> … </div>                                      <!-- le contenu, 56 px sous l'en-tête -->
<div class="sl-bottom"> … </div>                                    <!-- facultatif : poussé en bas du panneau -->
```

`00` pour ce qui n'appartient à aucune partie (sommaire, règle d'or).

## Les mises en page

| Slide | Classe | Contenu |
|---|---|---|
| Couverture, fin | `sl sl-cover` | `sl-kicker`, `h1` (112 px), `sl-sub`, `sl-bar`, `sl-by` |
| Sommaire | `sl` + `ol.sl-toc` | une liste à filets sur deux colonnes, numéros à l'accent |
| Intercalaire de partie | `sl sl-part` + `data-theme="dark"` | `sl-tag` en grand, `h1`, `sl-sub`, `sl-program` |
| Notion | `sl` + `ol.sl-points` | titre, idée, 2 à 4 points, un encadré « À retenir » en bas |
| Texte et code | `sl` + `.sl-duo` | points à gauche (4/10), code, tableau ou figure à droite (6/10) |
| Grand énoncé | `sl` + `p.sl-big` | une phrase à 76 px, la fin dans `<em>` soulignée d'un trait d'accent |
| Schéma | `sl` + `figure.sl-fig` | un schéma en image, au style du deck (skill `diagrams`, `--pour`), légendé |
| Graphique | `sl` + `.sl-chart` | un graphique de l'écrit (7/10) et deux points (4/10) |
| Tableau | `sl` + `.sl-zn` | un `zn-table` Panneau, agrandi |
| Comparaison | `sl` + `.sl-zn.sl-pair` | deux encadrés Bandeau côte à côte (à éviter / à faire) |
| Chiffres clés | `sl` + `.sl-figures` | deux à quatre chiffres en ligne sous un filet d'accent, sans case |
| Citation | `sl` + `blockquote.sl-quote` | guillemet d'accent, la phrase à 60 px, la source |

### Couverture et fin

```html
<section class="sl sl-cover">
  <div class="sl-panel">
    <p class="sl-kicker">Kit de démarrage</p>
    <h1>Claude, Roblox et vibecoding</h1>
    <p class="sl-sub">Ce que l'auditoire saura à la fin, en une ou deux phrases.</p>
    <div class="sl-bar"></div>
    <p class="sl-by"><span><b>Alexis Munch</b></span><span>décembre 2026</span><span>13 slides</span></p>
  </div>
</section>
```

La fin reprend la couverture : `sl-kicker` « Pour finir », un titre court, une phrase, et dans `sl-by` l'appel à la
suite (« Une question ? » · **On en parle.**).

### Sommaire

```html
<ol class="sl-toc">
  <li><span class="sl-toc-num">01</span><div><h3>Les bases</h3><p>Bien travailler avec une IA</p></div></li>
  …
</ol>
```

Deux colonnes, remplies de haut en bas : les parties s'écrivent dans l'ordre. Neuf parties au plus.

### Intercalaire de partie

```html
<section class="sl sl-part" data-theme="dark">
  <div class="sl-panel">
    <span class="sl-tag">01</span>
    <h1>Les bases du vibecoding</h1>
    <p class="sl-sub">Ce que la partie apporte, en une phrase.</p>
    <div class="sl-program"><small>Au programme</small><p><span>Vibecoder</span><span>Bien demander</span></p></div>
  </div>
</section>
```

`data-theme="dark"` donne les valeurs sombres de Zinc, à l'écran comme dans le PDF.

### Notion

```html
<div class="sl-body">
  <ol class="sl-points">
    <li><div><h3>Une étape à la fois</h3><p>Demande une seule chose, vérifie-la, puis enchaîne.</p></div></li>
    …
  </ol>
</div>
<div class="sl-bottom sl-zn zn-prose" style="--sl-zoom:1.9">
  <div class="zn-callout zn-callout-note"><span class="zn-callout-title">À retenir</span><p>…</p></div>
</div>
```

### Composants agrandis : `.sl-zn`

Tout composant du catalogue (encadré, code, tableau, badge, graphique, schéma en cartes, étapes) entre dans une slide
dans un bloc `.sl-zn zn-prose`, agrandi ×2. Pour un bloc dense, réduire un peu : `style="--sl-zoom:1.8"` (jamais
sous 24 px : le contrôle le signale).

```html
<div class="sl-body sl-duo">
  <ol class="sl-points">…</ol>
  <div class="sl-zn zn-prose" style="--sl-zoom:2.1">
    <figure class="zn-code zn-code-term">…</figure>
  </div>
</div>

<div class="sl-body sl-zn zn-prose sl-pair">          <!-- comparaison -->
  <div class="zn-callout zn-callout-danger zn-callout-band"><span class="zn-callout-title">À éviter</span><p>…</p></div>
  <div class="zn-callout zn-callout-tip zn-callout-band"><span class="zn-callout-title">À faire</span><p>…</p></div>
</div>
```

### Grand énoncé, chiffres clés, citation

```html
<p class="sl-big">Tu es le chef de projet, mais <em>c'est toi qui décides, vérifies et assumes.</em></p>

<div class="sl-figures">
  <div><b>12 400</b>joueurs différents en novembre</div>
  <div><b>18 min</b>de session en moyenne</div>
</div>

<blockquote class="sl-quote"><p>Si tu ne peux pas l'expliquer, tu ne peux pas le maintenir.</p><small>la source</small></blockquote>
```

### Schéma et graphique

```html
<figure class="sl-fig">
  <img src="img/cicd.png" alt="…">                 <!-- PNG du skill diagrams ; embarqué par render.py, avec sa version sombre -->
  <figcaption class="sl-cap"><b>Figure 3.</b>La légende, en une phrase.</figcaption>
</figure>

<div class="sl-chart">
  <div class="sl-zn zn-prose">
    <ul class="zn-legend"><li style="--c:var(--series-1)">Joueurs</li>…</ul>
    <svg class="zn-chart" viewBox="0 0 500 200" role="img" aria-label="…">…</svg>
  </div>
  <ol class="sl-points">…</ol>
</div>
```

Un schéma se fait avec le skill `diagrams` (`render.py schema.html --pour deck.html`), au format large ; son PNG clair entre dans `.sl-fig`. Un graphique suit
les règles des graphiques de l'écrit (`references/ecrit.md`) : séries dans l'ordre, contexte en gris, pas de camembert.

## Les vues

| Adresse | Vue |
|---|---|
| `deck.html` | les slides l'une sous l'autre, à la largeur de la fenêtre ; bouton **Présenter** |
| touche **P**, ou `#present` | une slide à la fois en plein écran ; flèches, espace, clic pour avancer, Échap pour sortir |
| `#slide-4` | la slide 4 seule, en taille réelle |
| `#overview` | trois slides par ligne |
| `#notes` | les slides avec les notes de l'orateur |

À l'impression (et `render.py --pdf`) : une slide par page de 1920 × 1080, intercalaires sombres compris.
