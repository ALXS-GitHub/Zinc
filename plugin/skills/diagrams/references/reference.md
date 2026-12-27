# Référence — composants, liens, placement

Catalogue à consulter pendant l'écriture d'un schéma. L'idée d'un schéma, la méthode et le gabarit sont dans
`SKILL.md` ; ici, le HTML exact de chaque composant et toutes les options.

Sommaire : [Squelette](#squelette) · [Styles et couleurs](#styles-et-couleurs) · [Blocs](#blocs) · [Groupes, couloirs, phases](#groupes-couloirs-phases) · [Boîtes](#boîtes) ·
[Annotations](#annotations) · [Liens](#liens) · [Placement libre](#placement-libre) · [Légende](#légende) ·
[Contrôle](#contrôle) · [Recettes](#recettes)

## Squelette

```html
<style> /* réglages du schéma (facultatif) : --gap-x, --gap-y ; couleurs en tokens var(--…) seulement */ </style>
<div class="page">
  <h1>Sujet</h1>
  <p class="sub">La phrase à retenir (facultative).</p>
  <div class="canvas">
    <div class="diagram" data-flow="lr" style="width:…; grid-template-columns:…; grid-template-rows:…;">
      … zones, blocs, notes …
      <svg class="wires"></svg>
    </div>
  </div>
  <div class="legend" data-auto></div>
</div>
<script> const LINKS = […]; const LEGEND = {…}; </script>
```

Grille de `examples/archi-cloud.html` :

```html
<div class="diagram" data-flow="lr" style="width:1308px;
     grid-template-columns: 240px 60px 190px 22px 184px 184px 52px 250px;   /* blocs | gouttières à libellé (60, 52) | petite gouttière (22) */
     grid-template-rows: 24px 22px 106px 28px 128px 8px 116px 14px;">       /* lien du dessus | titres | blocs | libellés | bloc principal | respiration | blocs | note */
```

- `data-flow="lr"` (gauche → droite) ou `"tb"` (haut → bas) : sert seulement à déduire les côtés d'ancrage.
- Chaque élément se place par `style="grid-column:C;grid-row:R"` (`C1/C2` pour couvrir plusieurs cellules).
- L'écart entre deux cellules est de 18px (`--gap-x`, `--gap-y`).
- Un bloc peut être plus haut que sa rangée (un bloc de 66px dans une rangée de 28px, calé avec `--dy`) pour le
  glisser entre deux rangées sans écarter le reste. Le contrôle signale tout chevauchement.

## Styles et couleurs

**Le style** est celui de Zinc, sur `<html data-style="…">`, posé par `render.py --style` ou `--pour`. Sans attribut :
Panneau. Le HTML du schéma ne change pas ; ce que chaque style en fait (`styles-schemas.jpg` les montre tous) :

| Style | Le schéma |
|---|---|
| Panneau (défaut) | S1J : zones `surface-muted` sans contour, blocs à trait fin, flèches ouvertes |
| `net` | des filets seulement, titre de zone au-dessus d'un trait, coins de 4 px |
| `tempere` | coins doux, ombre légère, coudes arrondis, titres en Outfit |
| `silent` | aucun contour : des aplats, des liens discrets |
| `autocollant` | blocs découpés et posés, titres de zone en étiquettes à tranche d'accent |
| `trame` | cases de BD, titres en cartouches, trame, couleur imprimée à côté du trait |
| `atelier` | papier millimétré, équerres, cotes effilées, coupe hachurée, légende en cartouche |
| `gazette` | figure gravée : colonnes entre filets, italique, cadre double sur le bloc mis en avant |
| `croquis` | au feutre : contours et liens à main levée, textes manuscrits, hachures |
| `surligneur` | coup de surligneur sur les noms qui comptent, neutre chaud |

**La taille** : S1J par défaut ; SJ (`<html data-schema="sj">`) sur demande, pour lire de loin (`examples/sj-archi-cloud.html`).

**Couleurs : les tokens de Zinc, rien d'écrit en dur.** Un bloc est blanc ; il prend un ton seulement pour dire sa
nature, et la légende le nomme. Convention, à reprendre sauf raison contraire :

| Ton | Classe | Sert à | Tokens |
|---|---|---|---|
| accent (jaune par défaut) | `k-accent` | ce que le schéma met en avant : nouveauté, apport, étape automatisée | `accent-tint`, `accent-ink` |
| vert-sarcelle | `k-green` | données (base, stockage, artefacts) | `schema-data-tint`, `-line`, `-ink` |
| violet | `k-violet` | modèle d'IA, agent | `schema-ai-tint`, `-line`, `-ink` |
| ambre, en pointillé | `k-amber` + `dashed` | à compléter, à décider | `schema-todo-tint`, `-line`, `-ink` |
| bleu · rose · sarcelle | `k-blue` · `k-rose` · `k-teal` | information · risque, retour · autre nature (rare) | `info-*` · `danger-*` · `series-3` |
| gris · noir | `k-gray` · `k-black` | neutre (couloir, légende « Composant ») | `text-muted`, `text` |

- Sur un bloc, `k-* fill` le teinte (fond, contour, icône) ; sans `fill`, seule l'icône prend le ton. En S1J, les
  icônes restent grises sauf raison.
- **Autre accent** : `<html data-accent="bleu">` (ou `teal`, `violet`, `vert`, `rose`, `graphite`) : les blocs
  `k-accent` et les liens `accent` suivent. Réglage local : redéfinir un ton avec d'autres tokens dans le `<style>`
  de réglages, par ex. `.k-accent { --bg: var(--info-tint); --fg: var(--info-ink); --bd: var(--info-ink); }`.
- Le schéma suit le mode de l'appareil (`<html data-mode="dark|light">` pour forcer) ; la capture PNG est en clair,
  sauf `--dark`. Un schéma pour l'écrit se relit d'abord en clair.
- **Idée simple dans une page** (plusieurs sources vers une seule cible) : pas ce skill, le composant **Cartes** de
  Zinc (`zn-flow`, dans le catalogue des skills `pages` et `doc-site`).

## Blocs

```html
<!-- bloc : icône, nom, une ligne de sous-titre par <small> -->
<div class="node" id="api" style="grid-column:3;grid-row:2">
  <div class="ico"><i data-lucide="route"></i></div><div><b>API</b><small>REST · WebSocket</small></div>
</div>

<!-- bloc teinté, statut, logo du produit, sous-titre sur deux lignes -->
<div class="node k-accent fill" id="cache" style="grid-column:5;grid-row:2">
  <em class="badge">nouveau</em>
  <div class="ico"><img data-logo="si:redis"></div>
  <div><b>Cache</b><small>Redis</small><small>réponses fréquentes</small></div>
</div>

<!-- bloc sans icône, nom technique en chasse fixe -->
<div class="node" id="chat" style="grid-column:1/-1"><div><b>Interface de chat</b><code>chat-ui</code></div></div>
```

| Variante | Classe | Notes |
|---|---|---|
| Externe au système | `.node.ext` | contour pointillé gris |
| Pointillé à la teinte (prévu, à compléter) | `.node.dashed` | avec `<em class="badge soft">à compléter</em>` |
| Sujet de l'explication | `.node.hl` | contour `accent-ink` et halo `accent-tint` ; un seul par schéma |
| Personne / rôle | `.node.person` | icône ronde, sans cadre ; colonne étroite |
| Décision | `.node.decision` + `k-*` | losange ; 3 mots max dans `<b>` ; rangée de 100px ; chaque branche porte un `label` |
| Début / fin | `.node.terminal.start` / `.node.terminal` | pastille ; seulement `<b>` |
| Numéro d'étape | `data-step="3"` | pastille à l'encre en haut à gauche |
| Statut | `<em class="badge">` (gris foncé : « nouveau ») / `class="badge tone"` (plein, au ton du bloc) / `class="badge soft"` (contour au ton) | 1–2 mots |
| Décalage fin | `style="--dx:12px;--dy:-6px"` | pousser un bloc de quelques px sans quitter la grille |
| Texte long · étiquettes | `<p>` · `<span class="chip">` | une phrase dans un bloc ; petites étiquettes (version, taille) |
| Étiré sur la hauteur de sa rangée | `.node.tall` | rangée de blocs de même hauteur, bloc principal plus haut |
| Sous-titre technique (nom de dépôt, paquet) | `<code>…</code>` à la place de `<small>` | chasse fixe |
| Statut centré / à gauche | `<em class="badge center">`, `class="badge left"` | par défaut le statut est en haut à droite |

- Sous-titre sur plusieurs lignes : **un `<small>` (ou `<code>`) par ligne**. Un `<small>` qui passe seul à la
  ligne est signalé par le contrôle ; pour l'accepter en connaissance de cause, classe `wrap` sur le bloc.
- Un bloc peut couvrir plusieurs colonnes (`grid-column:5/7`) : les liens vers les blocs du dessus ou du dessous
  tombent droit, au centre de chaque petit bloc, sans option.
- Dans une zone, soit tous les blocs ont une icône, soit aucun.

## Groupes, couloirs, phases

```html
<div class="group main" id="cloud" style="grid-column:3/5;grid-row:2/7"></div>     <!-- fond de la zone -->
<div class="group-label" style="grid-column:3;grid-row:2"><img data-logo="si:supabase">Supabase</div>   <!-- son titre -->
```

- Une zone n'a pas de teinte : `surface-muted` par défaut (sans contour en S1J), classe `.main` pour la zone principale (fond `surface`, qui suit le
  thème et le mode sombre — jamais `background:#fff` en dur).
  `.group.ext` = cadre pointillé sans fond (ensemble hors système).
- **Zones imbriquées** : utiliser des `.box` (section suivante). `.group.outer` existe pour envelopper des
  `.group` déjà posés sur la grille : il couvre leurs cellules plus une rangée de titre au-dessus, déborde de 34px
  sur les côtés et de 30px en bas (prévoir une gouttière ≥ 50px de chaque côté et une rangée de 6px dessous).
- **Couloirs** (qui fait quoi) : un `.group.lane k-*` par rangée, `grid-column:1/-1`, et un `.lane-label k-*`
  dans la première colonne (≈ 124px). Prévoir `--gap-y: 22px` et `--gap-x: 46px` (voir `examples/process.html`).
- **Phases** (colonnes d'un process) : `<div class="phase" style="grid-column:2;grid-row:1">Cadrage</div>`.
- Un lien peut traverser la bordure d'un groupe ; il ne doit jamais passer sous un bloc ni sur un titre.

## Boîtes

Une **boîte** est un groupe qui *contient* ses éléments dans le HTML. Elle a sa propre grille : ses rangées ne
dépendent pas du reste du schéma. À utiliser pour des groupes imbriqués, une colonne latérale, un avant / après
(exemples : `examples/avant-apres.html`, `examples/3-riche-plateforme-donnees.html`).

```html
<div class="diagram" data-flow="lr" style="width:1340px; grid-template-columns: 1fr 196px 1fr;">
  <div class="box" id="avant" style="grid-column:1; grid-template-rows:auto auto 1fr">
    <div class="group-label"><span>Situation actuelle<small>Un seul environnement</small></span></div>
    <div class="box" id="appli" style="grid-template-columns:1fr 1fr">            <!-- boîte dans la boîte -->
      <div class="group-label">Projet applicatif<span class="pill k-amber dashed">à compléter</span></div>
      <div class="node" id="chat" style="grid-column:1/-1"><div><b>Interface de chat</b><code>chat-ui</code></div></div>
      <div class="node" id="api"><div><b>API</b><code>core</code></div></div>
      <div class="node" id="ing"><div><b>Ingestion</b><code>ingest</code></div></div>
    </div>
    <div class="box" id="donnees" style="grid-template-columns:1fr 1fr; grid-template-rows:auto 1fr"> … </div>
  </div>
  <div class="box" id="apres" style="grid-column:3"> … </div>
  <svg class="wires"></svg>
</div>
```

- Dans une boîte, les enfants se placent dans l'ordre (pas besoin de `grid-column` / `grid-row`) ; donner
  `grid-template-columns` à la boîte pour plusieurs colonnes, `grid-column:1/-1` à un bloc pleine largeur.
- Le titre `.group-label` est le premier enfant ; `<small>` = sous-titre ; une `.pill` s'y range à droite.
- Une boîte posée dans la grille racine a exactement l'emprise d'un `.group` sur les mêmes cellules : on peut
  mélanger groupes sur cellules et boîtes (ex. une `.stack` de deux boîtes dans la colonne de droite).
- Deux boîtes côte à côte dans la même rangée ont la même hauteur ; pour que la dernière boîte interne remplisse
  le reste : `grid-template-rows:auto auto 1fr` sur la boîte parente, et `.node.tall` sur ses blocs.
- `.stack` = conteneur sans cadre (empiler deux boîtes dans une cellule). `.box.ext` = cadre pointillé.
- **Lien vers une boîte ou un groupe** : lui donner un `id` et l'utiliser dans `LINKS`
  (`["ingestion", "donnees"]`, `["avant", "apres", { label: "Migration" }]`,
  `["poste", "cloud", { from: "t", to: "t", plain: true }]` pour passer par-dessus : prévoir une rangée vide
  de 24px en haut de la grille).
- Étiquette hors boîte (groupe sur cellules) : `<div class="pill" style="grid-column:6;grid-row:2;justify-self:end">…</div>`.

## Annotations

```html
<div class="note" style="grid-column:3/5;grid-row:6"><b>À retenir</b> : ce que le dessin seul ne dit pas.</div>
<div class="note plain" …>remarque discrète, sans cadre</div>
<pre class="code" id="yaml" data-title="train.csv.dvc" style="grid-column:2;grid-row:7"><span class="k">outs</span>:
- <span class="k">md5</span>: <span class="s">3f2a9c41…e81b</span></pre>
```

- Une note n'est pas un bloc : pas de flèche vers elle. Pour la rattacher, un lien `{ plain: true, dot: true }`.
- `.code` : `.k` (clé / mot-clé), `.s` (valeur / chaîne), `.c` (commentaire). 3 à 6 lignes, pas un fichier entier.
- 1 à 3 notes par schéma. Si tout a besoin d'une note, c'est le découpage en blocs qui est à revoir.

## Liens

`const LINKS = [ ["source", "cible", { options }], … ]` — source / cible = `id` d'un bloc, d'un groupe, d'une
boîte, d'une note ou d'un `.code`, ou un point `[x, y]`.

| Option | Effet |
|---|---|
| `from`, `to` | Côté d'ancrage `"l" "r" "t" "b"`. Par défaut : déduit de la position réelle des deux blocs (l'un au-dessus de l'autre → vertical ; côte à côte → horizontal), sinon du sens `data-flow` |
| `fromAt`, `toAt` | Position le long du côté, 0..1 (défaut .5). Deux liens qui arrivent sur le même côté : `.3` et `.7` |
| `at` | Position du coude entre les deux blocs, 0..1 (défaut .5). **Même `at` + même source ou cible = bus commun.** `at` différents = deux familles séparées |
| `via` | Points de passage `[[x, y], …]`, reliés à angle droit. `x` / `y` = nombre (px dans `.diagram`) ou expression relative à un bloc : `"api.r+40"`, `"db.b+24"`, `"worker.cx"`, `"go.cy"` (`l r t b cx cy`, ± px). Préférer les expressions : elles suivent le bloc si la grille change |
| `detour` | Écart en px d'une boucle en U ou d'un retour en arrière (défaut 28) |
| `label` | Libellé en texte nu à côté du trait ; `"\n"` pour deux lignes. `labelAt` 0..1 le long du lien (défaut .5) ; `labelDx`, `labelDy` décalage en px |
| `labelSide` | `"above"` `"below"` `"left"` `"right"`. Par défaut : au-dessus d'un tronçon horizontal, à droite d'un tronçon vertical |
| `step` | Numéro d'étape : rond plein posé sur le trait, seul ou avec un `label` |
| `dash`, `dot` | Pointillé (asynchrone, dépend de, à venir) · pointillé fin (rattacher une note) |
| `accent` | Couleur de l'accent (`accent-mark`), 2px : **le** chemin à suivre |
| `color` | un ton : `"accent" "blue" "green" "teal" "violet" "amber" "rose" "gray" "black"` (jamais un `#hex` : refusé au contrôle) |
| `width` | Épaisseur en px (défaut 1.1 en S1J, 1.3 en SJ) |
| `both` · `plain` | Flèche aux deux bouts · aucune flèche |

Routage automatique :
- deux blocs alignés → trait droit ; un bloc large face à un bloc étroit → trait droit au centre de l'étroit
  (si ce centre tombe bien en face du bloc large, sinon coude) ;
  sinon deux coudes (position `at`) ; côtés perpendiculaires → un coude ;
- **même côté** des deux blocs (`from: "b", to: "b"`) → boucle en U qui contourne par ce côté (`detour`) ;
- cible « derrière » la source (retour en arrière) → contournement automatique ; pour maîtriser le trajet, `via`.

## Placement libre

`class="free"` sort un élément de la grille pour le poser en coordonnées (px, origine en haut à gauche de
`.diagram`) :

```html
<div class="note plain free" style="--x:430px;--y:172px;--w:210px">Précision posée à un endroit précis.</div>
```

- À réserver à une note ou une étiquette qui ne tombe dans aucune cellule. Les blocs restent dans la grille :
  c'est elle qui garantit les alignements et la régularité.
- `python scripts/render.py schema.html --grid` produit `schema-grid.png` avec un quadrillage gradué tous les
  50px : lire les coordonnées dessus plutôt que les deviner.

## Légende

`<div class="legend" data-auto></div>` est remplie d'après `LEGEND` :

```js
const LEGEND = {
  blocks: { gray: "Composant", green: "Données", accent: "Mis en avant", "amber dashed": "À compléter", "violet diamond": "Décision" },
  line: "Flux", accent: "Chemin principal",
  links: { green: "Validé", "rose dashed": "Retour pour correction" },
  dash: "Asynchrone",
};
```

Clé de `blocks` = ton, suivi éventuellement de `dashed` ou `diamond`. Ne lister que ce qui est utilisé : la légende nomme chaque couleur et chaque trait du schéma.
On peut aussi écrire la légende à la main (`<span class="k-accent"><i></i>Nouveauté</span>`, `<span><i class="l d"></i>…</span>`).

## Contrôle

`render.py` lit le rapport du moteur. Messages et remèdes :

| Message | Remède |
|---|---|
| lien … : traverse « X » | changer `at`, `from` / `to`, ou tracer avec `via` ; sinon déplacer X |
| lien … : repasse dans son propre bloc | le `via` ou le côté d'ancrage fait demi-tour : changer de côté |
| lien … : blocs presque alignés (écart de N px) | même rangée / mêmes centres (en libre : corriger `--y` ou `--x`) |
| lien … : trop court | écarter les deux blocs (gouttière), la flèche a besoin de ≈ 14px |
| libellé … : chevauche « X » / un autre libellé | `labelAt`, `labelDx` / `labelDy` |
| libellé … : posé sur le lien … | le libellé est sur un tronçon partagé ou croisé : `labelAt` après l'embranchement |
| « X » chevauche « Y » | deux éléments dans la même cellule ou coordonnées libres en collision (`data-over` sur une note posée volontairement sur un bloc) |
| nom / sous-titre sur 2 lignes | raccourcir, élargir la colonne (`width`), ou `<p>` |
| texte trop long pour le losange | 3 mots max, ou `style="min-width:190px"` |
| « X » sort du schéma | agrandir `width` / `height` de `.diagram` |
| icône Lucide introuvable · logo introuvable | vérifier le nom (lucide.dev/icons, simpleicons.org, devicon.dev) |
| bandeau rouge « bloc introuvable » | `id` mal orthographié dans `LINKS` |
| couleur écrite en dur (style, `<style>` de réglages, `color` d'un lien) | un ton `k-*` ou un token `var(--…)` ; seule exception : la couleur d'un logo (`data-logo="si:<slug>:<couleur>"`) |
| `data-theme="classique"` | thème retiré : supprimer l'attribut, ou `python scripts/sync.py schema.html` |
| `data-schema`, `data-accent`… inconnu | `data-schema="sj"` ; `data-accent` `teal bleu violet vert rose graphite` ; `data-mode` `light dark` |

Sans exécution de code : relire soi-même cette liste, cellule par cellule, et le dire à l'utilisateur.

## Recettes

- **Libellé entre deux zones** : colonne-gouttière de 50–60px (jusqu'à 90px pour un libellé de trois mots) ; le
  texte se pose au-dessus du tronçon. Sur un lien coudé, `labelAt: 1, labelDx: -45` le cale juste avant le bloc
  d'arrivée.
- **Flux numéroté** : `step: 1, 2, 3…` sur les liens du chemin, et les numéros repris dans `.sub`.
- **Process** : phases en colonnes (`.phase`), acteurs en couloirs (`.group.lane`), `data-step` sur les blocs,
  `.decision` avec une branche `color: "green"` et une branche retour `color: "rose", dash: true`.
- **Boucle de retour** vers un bloc situé avant : `{ from: "l", to: "b", toAt: .7 }` (un coude) si le bloc cible
  est au-dessus, ou `{ from: "b", to: "b" }` (U) s'il est sur la même rangée.
- **Deux liens vers le même côté** : `toAt: .3` et `toAt: .7`.
- **Détail d'un bloc** (contenu d'un fichier, schéma de table) : `<pre class="code">` dans la cellule voisine,
  rattaché par `{ plain: true, dot: true }`.
- **Avant / après** : deux `.box` (colonnes 1 et 3), une colonne étroite au milieu pour le lien
  `["avant", "apres", { width: 1.8, label: "Migration" }]` et une `.note.plain` décalée (`--dy`) dessous ;
  nouveautés en `.fill` + badge. Voir `examples/avant-apres.html`.
- **Plus de 20–25 blocs** : une vue d'ensemble où chaque zone est un seul bloc, puis un schéma par zone.
- **Figure Word** : `render.py --figure` (ajouter `--scale 3` si la figure occupe toute la largeur d'une page A4).
