# Référence : dossier source d'une doc

Ce fichier décrit ce qui est propre à doc-site (dossier source, `site.json`, pages, liens, sorties, coquille).
**Les composants du contenu** (encadrés, code, tableaux, badges, étapes, figures…) sont dans
`references/catalogue.md` : le catalogue de Zinc · Écrit, commun avec `documents` et `pages`. Une classe qui n'est
dans aucun des deux (ni dans `custom.css`) est refusée par `build.py`.

## Le dossier

```
ma-doc/
  site.json            titre, navigation, sortie, options du style
  pages/
    index.html         une page = un fichier, nommé par son identifiant (minuscules, tirets)
    installation.html
    img/schema.png     images locales, embarquées au build
  custom.css           facultatif : styles propres à la doc (tokens seulement)
  custom.js            facultatif : comportement propre à la doc
  dist/                généré par build.py — ne jamais y écrire, il est entièrement régénéré
  index.html           généré : raccourci vers la doc construite (c'est lui qu'on ouvre)
```

## site.json

```json
{
  "title": "Nom de la doc",
  "subtitle": "Une ligne sous le titre (facultatif)",
  "options": {},
  "output": "auto",
  "nav": [
    { "group": "Démarrer", "pages": ["index", "installation"] },
    { "group": "Guides", "pages": ["guide-a", "guide-b"] },
    { "page": "faq", "title": "Questions fréquentes" }
  ],
  "footer": "Texte court en bas de chaque page (facultatif)"
}
```

- **nav** fixe l'ordre des pages (barre latérale, précédent / suivant). Chaque page de `pages/` doit y figurer
  une fois. Un groupe = un petit titre en capitales dans la navigation, repris au-dessus du titre de ses pages ;
  `{ "page": … }` = une page hors groupe.
- Le titre d'une page dans la navigation est son `<h1>`, sauf si `"title"` le remplace.
- **output** : `auto` (un fichier jusqu'à 10 pages et 1,5 Mo, sinon un fichier par page), `single`, `multi`.
  Les options `--single` et `--multi` de `build.py` priment.
- **name** (facultatif) : nom du fichier de sortie ; par défaut, le nom du dossier.
- **mark** (facultatif) : la lettre de la marque, dans le carré d'accent ; par défaut, l'initiale du titre.
- **options** (facultatif) : le style. Vide = Zinc tel quel, accent jaune.

| Option | Valeurs | Quand |
|---|---|---|
| `accent` | `teal`, `bleu`, `violet`, `vert`, `rose`, `graphite` | l'utilisateur veut une autre couleur ; tout ce qui est « à l'accent » suit |
| `tone` | `epure` | repères à l'accent passés au gris, sur demande |
| `style` | `net`, `tempere`, `silent`, `autocollant`, `trame`, `atelier`, `gazette`, `croquis`, `surligneur` | un autre style que Panneau, sur demande (`references/styles.md`) ; Surligneur pose aussi le neutre chaud |
| `neutral` | `pur`, `chaud` | température des gris, rarement |

Le champ `theme` des anciennes docs n'existe plus : `build.py` le signale.

## Une page

Un fragment HTML, sans `<html>`, `<head>`, `<style>` ni `<script>` : le style et le moteur sont communs.

```html
<h1>Titre de la page</h1>                      <!-- exactement un h1, en premier -->
<p class="zn-lead">Ce que la page permet de faire ou de comprendre.</p>
<p>…</p>

<h2>Première section</h2>                      <!-- les h2 forment « Sur cette page » et la recherche -->
<p>…</p>
```

- **Une page = un sujet** qu'on vient consulter seul. Les `h2` découpent la page ; « Sur cette page » les liste
  dès qu'il y en a deux (à droite, ou replié sous le chapeau sur un écran étroit).
- **Pas de numéro** de section dans une doc (`span.zn-num` est pour les documents et les pages). Les en-têtes de
  tableau restent neutres.
- Les `h2` et `h3` reçoivent un identifiant automatique tiré de leur texte (`Les commandes` → `les-commandes`),
  ou celui qu'on leur donne (`<h2 id="…">`).
- Le contenu se compose avec le catalogue. Les usages courants dans une doc :

```html
<p>La commande suivante liste les tickets d'un projet :</p>
<figure class="zn-code zn-code-term">
  <figcaption class="zn-code-bar"><span>Terminal</span><span class="zn-code-lang">bash</span></figcaption>
  <pre><code data-lang="bash">$ zorg ticket list -p ZORG     # les tickets du projet</code></pre>
</figure>

<ol>
  <li><b>Cloner le dépôt.</b> <figure class="zn-code zn-code-term">…</figure></li>
  <li><b>Lancer le setup.</b> …</li>
</ol>

<div class="zn-steps"><details class="zn-step"><summary>Revenir en arrière</summary>
  <div class="zn-step-body"><p>…</p></div></details></div>
```

Dans un terminal, chaque commande commence par son invite (`$`, ou `PS>` pour PowerShell) : elle s'affiche à
l'accent, la commande en gras et colorée ; une ligne sans invite est une sortie, en gris. Échapper `<`, `>`, `&`.

## Liens entre pages

```html
<a href="@installation">Installation</a>                 <!-- vers une page -->
<a href="@synchro#les-commandes">les commandes</a>      <!-- vers une section d'une page -->
```

`build.py` les transforme selon la sortie (`#/page/section` dans un seul fichier, `page.html#section` sinon) et
refuse un lien vers une page inconnue. Les liens externes s'écrivent normalement (`https://…`).

## Images et schémas

`<img src="img/fichier.png">`, chemin relatif au dossier `pages/`. L'image est embarquée au build. Un schéma se
fait avec le skill `diagrams` (`render.py schema.html --pour site.json` : style de la doc, version claire et version sombre), puis s'insère dans une `figure.zn-figure` avec sa légende
`figcaption.zn-caption` (« Figure 1. »).

## Sorties

| | Un seul fichier | Un fichier par page |
|---|---|---|
| Où | `dist/<nom>.html` | `dist/site/` (`index.html`, une page par fichier, `assets/` partagés) |
| Liens | `#/page/section` | `page.html#section` |
| Pour | petite doc, à partager telle quelle | grosse doc, à héberger ou ouvrir depuis le dossier |

Dans les deux cas, la coquille de Zinc : navigation posée sur le fond (marque, recherche en pilule avec la touche
<kbd>/</kbd>, groupes, item actif en petite carte avec son point d'accent), contenu dans un panneau, « Sur cette
page » à droite, précédent / suivant, sélecteur Auto / Clair / Sombre (mémorisé). Sous 640 px : barre du haut
(menu, marque, recherche), navigation dans un tiroir, sommaire replié sous le chapeau. À l'impression : la page
seule, en clair.

Drapeaux d'adresse, pour les captures : `?dark`, `?light`, `?nav` (tiroir ouvert), `?check` (rapport de contrôle).

## Éléments sur mesure

```
ma-doc/custom.css     classes et styles propres à la doc (tokens var(--…) seulement)
ma-doc/custom.js      comportement propre à la doc, dans une fonction immédiate
```

Les deux fichiers sont facultatifs et partagés par toutes les pages : `build.py` les ajoute à la mise en page et
au moteur (dans le fichier unique, ou dans `dist/site/assets/`). Les classes de `custom.css` sont reconnues par
le contrôle ; une couleur écrite en dur y est refusée.

Bienvenus quand ils aident à comprendre ou à utiliser ce qui est documenté, ou quand l'utilisateur les demande :
schéma interactif, petite animation qui montre un enchaînement, sélecteur de système d'exploitation pour les
commandes, démo d'un composant, tableau filtrable de référence. À éviter dans une doc : quiz, jeux, effets
décoratifs, mise en scène marketing.

## Contrôles

`build.py` refuse : une page absente de la navigation ou citée sans exister, un lien `@page` inconnu, une classe
inconnue ou ancienne (`lead`, `callout k-…`, `pre.code`, `steps`…), une option inconnue dans `site.json`, une
couleur écrite en dur, un `<style>` ou `<script>` dans une page, une page sans `h1` unique ou sans chapeau
`p.zn-lead`, un encadré sans titre, un bloc de code sans barre, un tableau sans `zn-table`, un élément qui
déborde, une image introuvable, une page avec moins de 80 mots de texte rédigé ou plus de blocs que de texte.
