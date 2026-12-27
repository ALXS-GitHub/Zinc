---
name: "diagrams"
description: "Crée des schémas d'architecture et de process en HTML autonome + PNG, dans le style Zinc (Panneau, sobre, par défaut ; ou celui du document qui le reçoit : Trame, Atelier, Croquis, Gazette…) : zones à titre en capitales, blocs trapus à contour net et texte centré, liens orthogonaux avec libellés, légende. À utiliser dès que l'utilisateur demande un schéma, un diagramme, une archi, un process, un logigramme, une figure pour un document, « dessine-moi », « fais un schéma de… » (qu'il le veuille simple ou détaillé), ou de toi-même quand tu expliques un système à plusieurs composants reliés (≈4 éléments ou plus) et qu'un dessin serait nettement plus clair qu'une liste. Pas pour des données chiffrées (graphique), ni pour un diagramme de séquence, ni pour un enchaînement linéaire trivial."
---

# Schémas

Un schéma est un fichier HTML écrit à partir du modèle `templates/schema.html`, puis finalisé et vérifié par
`scripts/render.py`. Tous les schémas ont **la même construction**, qu'ils aient 5 blocs ou 20 : seule la quantité
de contenu change. Leur allure vient d'un **style de Zinc** : Panneau par défaut, sinon celui du livrable (§2, Style).

> **Le style commun.** `references/ecrit.md` est le guide de Zinc · Écrit, le même dans les skills d'écriture
> (`documents`, `pages`, `doc-site`, `diagrams`, `slides`) : thèmes et options, accent, mode sombre, écran étroit, règles des
> composants, graphiques, principes. Le lire avant de changer la couleur d'accent ou de mêler un schéma à un document ; le détail des schémas reste dans `references/reference.md`.

## 1. L'idée d'un schéma

Les schémas de `examples/` sont la référence. Un nouveau schéma doit avoir l'air de sortir de la même série :
**regarde le PNG de l'exemple le plus proche, puis copie la construction de son HTML** (sa grille, ses groupes,
sa façon de relier) avant d'écrire quoi que ce soit.

| Exemple | Montre |
|---|---|
| `1-simple-lien-magique` | Petit schéma : 6 blocs, 3 zones. Le style ne change pas quand le sujet est simple. |
| `2-moyen-cicd` | Schéma courant : une dizaine de blocs, un bloc large, des libellés, un lien entre zones. |
| `3-riche-plateforme-donnees` | Schéma dense : zones imbriquées, statuts, étiquettes, liens vers une zone. |
| `archi-cloud` | Architecture d'un livrable : zone principale blanche, dépendances en pointillé, notes. |
| `avant-apres` | Deux situations côte à côte, chacune avec ses zones imbriquées, reliées par une flèche. |
| `process` | Process : phases en colonnes, acteurs en couloirs, étapes numérotées, décision. |
| `sj-archi-cloud` | Le même que `archi-cloud` en **SJ** (`data-schema="sj"`) : traits marqués, pour lire de loin. |

Ce qui fait cette construction, et qu'on retrouve dans chaque exemple :

1. **Des zones** (poste, projet, plateforme, tiers…) avec un titre court en capitales, précédé d'une icône ou
   d'un logo. La zone principale a un fond blanc et un filet ; les zones autour sont gris clair ; une zone hors
   système est en pointillé. Tout bloc est dans une zone, sauf une personne.
2. **Des blocs trapus, tous faits pareil** : contour fin et sombre, texte centré, un nom en gras de 1 à 3 mots, puis 1 à
   3 lignes courtes (techno, rôle, contenu). Icône grise ou logo à gauche, ou pas d'icône du tout pour toute une zone.
3. **Blancs par défaut, teintés pour dire quelque chose.** Un bloc est blanc ; il est teinté seulement pour
   signaler sa nature (données, nouveauté, modèle, à compléter…), et la légende le dit. Deux ou trois natures
   teintées au plus. La couleur ne sert jamais à décorer ni à distinguer les zones entre elles.
4. **Une lecture de gauche à droite** : qui appelle (à gauche), le système (au centre), ce dont il dépend (à
   droite). Les blocs qui se parlent sont sur la même rangée ou la même colonne.
5. **Peu de liens, tous à angle droit**, fins, à pointe ouverte, chacun portant un sens. Trait plein = appel ou flux ; pointillé =
   dépendance, configuration, asynchrone. Un libellé de 1 à 3 mots quand le lien n'est pas évident.
6. **Les précisions en petit** : une étiquette sur le titre d'une zone (une propriété de toute la zone), une
   note en italique dans un coin, un statut posé sur le bord d'un bloc.
7. **Dense.** Les blocs voisins sont proches (18px) ; l'espace ne s'ouvre que là où un lien passe avec son
   libellé. Un titre court en haut à gauche, une légende en bas à gauche.

À ne pas faire : traits en diagonale, blocs éparpillés sans zone, une couleur par zone, blocs larges et plats,
longues phrases dans les blocs, flèches qui se croisent parce que les blocs sont mal rangés.

## 2. Méthode

1. **Une question = un schéma.** Écris la phrase que le schéma doit faire comprendre. Liste les zones, les
   blocs de chaque zone, les liens. Au-delà de 20–25 blocs, fais une vue d'ensemble et des zooms.
2. **Choisis l'exemple le plus proche** (tableau ci-dessus), regarde son PNG et lis son HTML. Pour le HTML
   exact d'un composant ou une option de lien : `references/reference.md`.
3. **Copie `templates/schema.html`** dans le dossier de sortie. Tu n'édites que le `<style>` de réglages, le
   contenu de `.diagram`, `LINKS` et `LEGEND`. Ne touche jamais à `<style id="diagram-theme">`,
   `<style id="diagram-css">` ni à `<script id="diagram-engine">`.
4. **Pose la grille** (§3), place les zones et les blocs (§4), écris `LINKS` et `LEGEND` (§5).
5. **Finalise et contrôle.** Le script est dans le dossier de ce skill, à côté de ce fichier :
   ```
   python <dossier-du-skill>/scripts/render.py <fichier.html>
   ```
   Il embarque police, icônes et logos dans le HTML (fichier autonome, sans réseau), contrôle le schéma, et
   produit un PNG ×2 à la taille exacte. Corrige chaque problème listé et relance jusqu'à `Contrôle : OK`.
   Relance-le après chaque modification du HTML.
6. **Regarde le PNG** et relis-le avec la liste du §7, à côté du PNG de l'exemple choisi. Compte 2 à 4 tours.
7. **Livre** (§8).

Options de `render.py` : `--style trame` (rendre dans un style de Zinc) · `--pour document.html` (figure pour ce
livrable, voir ci-dessous) · `--figure` (schéma seul, sans titre ni marge) · `--scale 3` (impression) · `--grid`
(quadrillage de coordonnées) · `--dark` (capture en mode sombre) · `-o fichier.png`.

**Style.** Un schéma se fait dans **tous les styles de Zinc**, ceux d'app compris ; `references/styles-schemas.jpg` montre
le même dans chacun, en clair et en sombre. Le HTML est identique d'un style à l'autre : seul `data-style` change.
- **Schéma demandé seul** : Panneau, en S1J (traits fins, sobre). Rien à écrire, ne pas demander.
- **Schéma dans un document, une page, une doc ou un deck** : toujours le style du livrable.
  `render.py schema.html --pour document.html` (ou `site.json`) reprend son style, son accent et son neutre, et sort la
  paire `schema-figure.png` et `schema-figure-dark.png`. N'écrire que la première dans le livrable : son rendu embarque
  les deux et montre celle de son mode (le papier garde la claire). Si le livrable change de style, relancer `--pour`,
  puis son rendu.
- **Style nommé par l'utilisateur** : `--style trame` (`atelier`, `croquis`, `gazette`, `autocollant`, `surligneur`, `net`,
  `tempere`, `silent` ; `panneau` pour revenir au défaut). Pour une app, le style de l'app.
- Une police plus large peut faire passer un texte à la ligne : le contrôle le dit, élargir alors la colonne.
- **SJ sur demande** (schéma à lire de loin, projeté) : `<html lang="fr" data-schema="sj">`, plus grand, dans tout style.
- **L'accent se change** à la demande : `<html data-accent="bleu">` (`teal`, `violet`, `vert`, `rose`,
  `graphite`) ; jaune par défaut.
- Le schéma suit le mode clair / sombre de l'appareil ; la capture PNG est en clair, sauf `--dark` et `--pour`.
- **Une idée simple dans une page** (quelques sources vers une seule cible) n'a pas besoin de ce skill : le
  composant **Cartes** de Zinc (`zn-flow`) s'écrit directement dans la page (skills `pages`, `doc-site`).

## 3. Gabarit

Une colonne par étape du flux, une rangée par niveau. Les mesures qui donnent le bon aspect :

| Repère | Valeur |
|---|---|
| Bloc | 170 à 250px de large, 66 à 110px de haut ; jamais plus de 3,5 fois plus large que haut |
| Bloc principal | jusqu'à 130px de haut, souvent sur 2 colonnes (`grid-column:5/7`) |
| Écart entre deux blocs voisins | 18px (automatique) |
| Colonne-gouttière, à écrire dans `grid-template-columns` | 50–60px là où un lien porte un libellé ou sépare deux zones ; ≈ 20px entre deux sous-ensembles d'une zone |
| Rangée de titres de zones | 22px |
| Rangée pour les libellés de liens verticaux | ≈ 28px, vide |
| Rangée vide en haut, si un lien passe par-dessus les zones | 24px |
| Largeur totale (`width` de `.diagram`) | somme des colonnes + 18px par écart ; 700 à 1350px selon le sujet |

- Une zone déborde de 16px autour de ses cellules : c'est pour cela qu'il faut une gouttière entre deux zones.
- `.tall` étire un bloc sur toute sa rangée ; `min-height` épaissit un bloc ; les blocs d'une même rangée ont
  la même hauteur.
- Si le schéma paraît vide, les colonnes sont trop larges. Si les blocs paraissent aplatis, les rangées sont
  trop basses. Ne raccourcis pas un texte pour « faire tenir » : élargis la colonne.

## 4. Composants

HTML exact et variantes dans `references/reference.md`.

| Élément | HTML |
|---|---|
| Bloc (blanc) · bloc teinté · bloc prévu ou externe | `.node` · `.node.k-* .fill` · `.node.dashed`, `.node.ext` |
| Contenu d'un bloc | `<div class="ico">` facultatif, puis `<b>` nom, puis un `<small>` par ligne (ou `<code>` pour un nom technique) |
| Statut sur un bloc (« nouveau », « à compléter ») · numéro d'étape | `<em class="badge">` · `data-step="3"` |
| Personne · décision · début / fin | `.node.person` · `.node.decision` · `.node.terminal` |
| Zone posée sur des cellules + titre | `.group` + `.group-label` |
| Zone conteneur, imbriquable · pile de zones dans une colonne | `.box` · `.stack` |
| Étiquette sur le titre d'une zone | `.pill` |
| Note en italique · note encadrée · extrait de code | `.note.plain` · `.note` · `<pre class="code">` |
| Couloir d'acteur + titre · en-tête de phase | `.group.lane` + `.lane-label` · `.phase` |

**Deux façons de faire une zone**, à combiner librement :
- `.group` : un fond posé sur des cellules de la grille. À utiliser quand des blocs de zones différentes
  doivent s'aligner entre eux (c'est le cas le plus courant ; voir `archi-cloud`, `2-moyen-cicd`).
- `.box` : un conteneur qui a sa propre grille. À utiliser pour des zones imbriquées, ou quand deux parties du
  schéma n'ont pas les mêmes rangées (voir `avant-apres`, `3-riche-plateforme-donnees`).

La zone principale reçoit la classe `.main` (`<div class="group main" …>`), jamais une couleur écrite en dur.

## 5. Liens, couleurs, textes

**Liens.** `const LINKS = [["source", "cible", { options }], …]`, où source et cible sont l'`id` d'un bloc
ou d'une zone. Les côtés et l'alignement sont déduits de la position : un bloc large au-dessus de deux petits
donne deux traits verticaux droits sans rien préciser. N'ajoute une option que pour sortir de l'ordinaire.

| Besoin | Option |
|---|---|
| Libellé · sur deux lignes · le déplacer le long du lien | `label: "HTTPS"` · `"a\nb"` · `labelAt: 0..1` |
| Pointillé · couleur · flèche aux deux bouts · sans flèche | `dash: true` · `color: "violet"` · `both: true` · `plain: true` |
| Choisir les côtés · passer par-dessus (même côté des deux) | `from: "b", to: "l"` · `from: "t", to: "t"` |
| Position du coude (même valeur = liens regroupés en bus) | `at: 0..1` |
| Deux liens sur le même côté d'un bloc | `toAt: .3` et `toAt: .7` |
| Étape numérotée · tracé à la main | `step: 2` · `via: [[x, y], …]` |

Le libellé se pose au-dessus d'un tronçon horizontal, à droite d'un tronçon vertical. Ne le mets pas sur un
tronçon partagé par deux liens. Toutes les options : `references/reference.md` § Liens.

**Couleurs.** Des tons, qui sont les tokens de Zinc — jamais une couleur écrite en dur (refusée au contrôle,
sauf la couleur d'un logo) : `k-accent`, `k-green`, `k-violet`, `k-amber`, `k-blue`, `k-rose`, `k-teal`,
`k-gray`, `k-black`. Sur un bloc, `k-* fill` le teinte ; sans `fill`, seule l'icône prend le ton. Convention,
à reprendre sauf raison contraire : **accent** (jaune doux, contour foncé) = ce que le schéma met en avant
(apport, nouveauté, étape automatisée) ; **vert** = données ; **violet** = modèle d'IA ; **ambre en
pointillé** = à compléter. Le badge « nouveau » est gris foncé. Les zones n'ont pas de teinte ; seule
exception, les couloirs d'un process, qui prennent un ton par acteur (`process`). Détail des tons et des
tokens : `references/reference.md` § Styles et couleurs.

**Légende.** `const LEGEND = { blocks: { gray: "Composant", green: "Données", accent: "Mis en avant",
"amber dashed": "À compléter" }, line: "Appel ou flux", dash: "Asynchrone" }`. Elle nomme chaque nature de bloc et chaque style de lien utilisés, et
rien d'autre. Toujours présente dès qu'un bloc est teinté.

**Textes.** Tout en français. `h1` = le sujet, court. `.sub` = la phrase à retenir, facultative (à supprimer
pour une figure de document). Titres de zones écrits normalement : le style les passe en capitales.

**Icônes et logos.** `<i data-lucide="nom"></i>` (catalogue : lucide.dev/icons ; courantes : `user`, `globe`,
`server`, `route`, `database`, `hard-drive`, `key-round`, `shield-check`, `network`, `container`, `cpu`, `bot`,
`workflow`, `git-branch`, `mail`, `bell`). Logo d'un produit : `<img data-logo="si:<slug>">` (simpleicons.org)
ou `<img data-logo="devicon:<nom>">` (devicon.dev). Dans une zone, soit tous les blocs ont une icône, soit
aucun. Un nom inconnu est signalé par `render.py` : remplace-le par une icône Lucide proche.

## 6. Placement libre

`class="free" style="--x:…;--y:…;--w:…"` sort un élément de la grille pour le poser en coordonnées. À
réserver à une note ou une étiquette qui ne tombe dans aucune cellule ; les blocs restent dans la grille,
c'est elle qui garantit les alignements. Détails : `references/reference.md` § Placement libre.

## 7. Relire le PNG

- [ ] Posé à côté de l'exemple choisi, il a l'air de la même série : mêmes zones, mêmes blocs, même densité.
- [ ] On lit de gauche à droite sans revenir en arrière ; le chemin principal saute aux yeux.
- [ ] Chaque bloc est dans une zone ; la zone principale est blanche.
- [ ] Les blocs sont trapus et de tailles cohérentes ; ni grand vide ni zone tassée.
- [ ] Aucun lien en diagonale, aucun croisement évitable, aucun libellé collé à un bloc.
- [ ] Les teintes disent quelque chose et la légende le dit.

## 8. Livrer

- **Fichier** : dans le dossier de travail (ou dans le projet si l'utilisateur veut le garder), avec un nom
  explicite (`archi-auth.html`). Après `render.py`, il s'ouvre hors ligne et se partage tel quel.
- **Poste local** : ouvre le HTML dans le navigateur (Windows : `Invoke-Item <fichier>` ; macOS : `open` ;
  Linux : `xdg-open`) et donne le chemin complet.
- **claude.ai** : lance `render.py` normalement (le bac à sable a un navigateur), puis présente le PNG et le
  HTML. Si aucune exécution de code n'est possible, relis le schéma contre `references/reference.md`
  § Contrôle et préviens que le rendu n'a pas pu être vérifié.
- **Figure pour un document** : `render.py <fichier> --pour <document>` (§2, Style).
- **Dans la réponse** : 2 ou 3 phrases sur ce que montre le schéma, pas une description bloc par bloc.

## 9. Pièges

- La taille de `.diagram` se donne avec `width` (et `height` en placement libre). `--x`, `--y`, `--w`, `--h`
  servent uniquement à placer un élément libre.
- Un lien droit relie deux blocs de même rangée ou de même colonne : le contrôle signale les blocs
  « presque alignés ».
- Un libellé ne doit toucher ni un bloc ni un autre lien ; il peut passer sur la bordure d'une zone. S'il manque
  de place, élargis la gouttière ou déplace-le (`labelAt`, `labelDx`).
- Un lien qui part vers le haut d'une zone traverse son titre s'il sort au milieu : décale-le avec `fromAt`.
- Si tu ajoutes du JavaScript à un schéma, mets-le dans une fonction immédiate : des variables globales comme
  `top`, `name` ou `status` entrent en conflit avec le navigateur.

## Entretien du skill

À lire seulement pour modifier le skill lui-même, pas pour faire un schéma.

- **Le style** (tokens de couleur, polices, coins, ombres) ne se modifie **que** dans le dépôt Zinc
  (`bun run ecrit`), puis `bun run plugin` le recopie dans `assets/design/` (thème, polices Hanken Grotesk et
  JetBrains Mono, `dstools.py`) et `references/ecrit.md` (le guide commun).
- **L'allure dans chaque style** : `styles/<id>/schema.css` dans le dépôt Zinc, jamais dans la copie de
  `assets/design/schemas/`. Les variables `--dg-*` (trait, coins, pointe `--dg-arrow`, coude `--dg-elbow`, tracé à la main
  `--dg-hand`) d'abord, des règles ensuite.
- **Les composants et le moteur** ont une source unique : `assets/diagram.css` (uniquement des tokens
  `var(--…)`, aucune couleur en dur : `bun run plugin` le refuse) et `assets/diagram.js`. Les mesures
  de S1J et de SJ sont les variables `--dg-*` en tête de `diagram.css`.
- Après une modification : `python scripts/sync.py` réinjecte thème, charte et moteur dans le modèle et les
  exemples (`python scripts/sync.py un-schema.html` met un schéma existant à niveau : `data-theme="classique"`
  retiré ; ses tons `k-*` restent valables, « mis en avant » s'écrit désormais `k-accent`). Relance ensuite
  `render.py` sur chaque exemple, puis monter la version du plugin
  (`plugin/.claude-plugin/plugin.json`), commiter et pousser le dépôt Zinc.
