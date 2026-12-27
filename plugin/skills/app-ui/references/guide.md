<!-- Copie de docs/guide.md du dépôt Zinc, générée par scripts/build-plugin.ts. NE PAS MODIFIER : changer docs/guide.md, puis bun run plugin -->

Zinc est le design système des apps perso d'Alexis. Il couvre d'abord les **interfaces d'app** ; son **annexe écrite** (« Écrit », `docs/ecrit/guide.md`) l'étend aux documents, pages explicatives, petites documentations, schémas et présentations. Les visuels (affiches, images) restent hors de Zinc. Les composants sont des composants React (`@zinc/ui`) stylés par des classes préfixées `zn-` ; les valeurs viennent toutes de `tokens.json`.

> **Source de vérité : le dépôt `zinc`.** Ce guide, les tokens, le moteur de thème, les styles et les composants vivent dans le dépôt. L'artefact Design System en est la vitrine, générée par `/design-sync` : il est en lecture seule. Pour changer quoi que ce soit, modifier le dépôt puis relancer la synchro. Installation et usage dans une app : section « Utiliser Zinc dans une app ».

> **Style par défaut : « Panneau ».** Navigation posée sur le fond, contenu dans un panneau surélevé ; police Hanken Grotesk. Les tokens et les composants de base suivent ce style. D'autres **styles** sont disponibles, calmes ou expressifs (voir « Styles »).

## Principes

- **Simple, classique, moderne.** Une interface qui se fait oublier : pas de reflets, pas de verre dépoli, pas de dégradés décoratifs, pas d'emoji en guise d'icônes, pas de cartes à bordure gauche colorée.
- **L'entre-deux, partout.** Ni tout rond ni tout carré ; ni aéré ni compact. Coins de 6 px (`radius-sm`) et 8 px (`radius-md`), 12 px (`radius-lg`) pour le panneau ; contrôles de 32 px (`control-md`) ; grille de 4 px.
- **Des plans lisibles.** L'app se lit en trois plans : la coquille `bg`, le panneau `surface`, les cartes `surface-subtle`. C'est le changement de fond, plus que les ombres, qui sépare les zones.
- **Des exceptions assumées, pas du hasard.** La recherche, les chips de statut et les interrupteurs sont des pilules (`radius-full`). Il n'y en a pas d'autres.
- **Une seule couleur d'accent.** `accent` porte l'action principale et l'état actif. Tout le reste est neutre ; les couleurs d'état (`success`, `warning`, `danger`, `info`) ne servent qu'aux états.

## Les trois couches

Le système est découpé en trois couches **indépendantes**. On doit pouvoir changer l'une sans toucher aux deux autres.

| Couche | Ce qu'elle décide | Où elle vit | Qui la change |
| --- | --- | --- | --- |
| **Disposition** | Ce qu'il y a dans le panneau : grille de cartes, tableau, formulaire centré, liste / détail | planche **Dispositions** (repères) | chaque page, selon son contenu |
| **Style** | L'allure : coquille Panneau, police, tailles, coins, bordures, ombres, densité | `type`, `spacing`, `radius`, `shadow`, `size`, `layout` | le design système (un style pour toutes les apps) |
| **Couleur** | Le thème : neutres, accent, mode clair / sombre, couleurs d'état | famille `color` | **l'utilisateur**, à tout moment, dans les réglages de l'app |

- Un composant ne contient **aucune couleur en dur** : il ne lit que les noms de `color`. Un nouveau thème = de nouvelles valeurs pour ces mêmes noms, sans rien recompiler.
- Un composant ne contient **aucun coin, aucune taille en dur** : il lit `radius-*`, `space-*`, `control-*`.
- Le système n'impose **aucune disposition** de page. La coquille (nav + panneau) fait partie du style ; ce qu'on met dans le panneau est libre.

## Couleur

Un thème se construit à partir de **trois graines**, réglables dans l'app (planche **Couleurs**, composant `ThemeSettings`) : un **neutre** (pur, ardoise par défaut, chaud, teinté par l'accent), un **accent** (jaune par défaut `#f5c518` / `#facc15`, teal, bleu, violet, vert, rose, graphite, ou n'importe quelle couleur), un **mode** (clair ou sombre). Le moteur (`@zinc/ui/theme`) en dérive tous les tokens `color`, les applique sur `:root` et enregistre le réglage localement. Avec les graines par défaut, il redonne exactement les valeurs de `tokens.json`. Les couleurs d'état ne dépendent pas de l'accent.

Plans :

- Coquille de l'app, derrière la nav et autour du panneau : `bg`.
- Panneau de contenu, menus, dialogues, champs : `surface`.
- Cartes et lignes posées dans le panneau : `surface-subtle`, avec `border`.
- Survol dans le panneau, piste des tabs, tags : `surface-muted`. Plan le plus profond : `surface-sunken`.
- Code et terminal : `code-bg`, **clair en clair** (`surface`, avec cadre `border-strong` et barre `surface-subtle`), `surface-sunken` en sombre. Le même bloc sert aux apps et à l'écrit.

Texte : `text` ; encre secondaire `text-soft` (légendes, titre d'un bloc de code) ; secondaire `text-muted` ; placeholders, eyebrows, compteurs `text-faint`. Tous trois tiennent ≥ 4,5:1 sur les quatre plans, dans les deux modes.

Accent :

- `accent` est un **aplat** : bouton principal (texte `on-accent`, survol `accent-hover`), interrupteur et case cochés, marque de l'app.
- Quand l'accent devient **texte ou icône** (lien, icône de l'item de nav actif), on utilise `accent-text`, sa version lisible. Un jaune clair n'est pas lisible en texte sur blanc ; `accent-text` le fonce juste assez.
- `on-accent` est calculé pour le meilleur contraste : encre foncée sur un accent clair (le jaune), blanc sur un accent foncé.
- Focus et champ actif : `focus-ring`.

Tons d'état pour les fonds teintés (encadré, badge) : `success-*`, `warning-*`, `danger-*`, `info-*` (`tint` le fond, `line` le filet, `ink` l'encre ≥ 4,5:1), et pour l'accent `accent-tint`, `accent-line`, `accent-ink`, plus `accent-mark` (marque vive de l'écrit). Séries des graphiques : `series-1` à `series-5` et `series-context` (aussi branchées sur `--chart-*` de shadcn). Coloration du code : `code-*`.

Contour d'un contrôle : `border-control` (≥ 3:1 sur les quatre plans, une case pouvant être posée dans une carte). Contour d'une carte ou du panneau : `border` (décoratif). Chaque état porte un **mot ou une icône** en plus de sa couleur ; `warning` est orange pour ne pas se confondre avec l'accent jaune.

## Typographie

- Une seule famille pour l'interface, `sans` (Hanken Grotesk), et `mono` (JetBrains Mono) pour le code. `display` sert au titre de page et au nom de l'app ; c'est la même police que `sans` par défaut.
- Échelle courte : `display` (titre de page, une fois par vue), `title` (carte, dialogue), `body` (13,5 px), `label` (boutons, nav, tabs), `caption` (méta), `eyebrow` (groupes de la nav, capitales, `text-faint`), `code`.
- Pas de police fantaisie, pas de titre en couleur d'accent, pas d'italique décoratif.
- `mono` sert à **afficher** du code : chemins et références dans une carte ou un tableau (`ZORG-26`), commandes, terminal, raccourcis. Un champ de saisie reste en `sans`, même s'il contient un chemin : une police mono plus petite que le texte voisin paraît floue dans un champ.

## Coquille, formes, profondeur

- **Coquille** : la nav est posée directement sur `bg`, sans fond propre. Le contenu vit dans un **panneau** `surface`, contour `border`, `shadow-sm`, coins `radius-lg`, séparé de la fenêtre et de la nav par `shell-gap` (6 px).
- **Nav** : items à `control-md`, `radius-md`, `text-muted`. Survol `surface-subtle`. Item actif : une petite carte `surface` avec `border` et `shadow-sm`, icône en `accent-text`.
- **Coins** : boutons, champs, items de menu `radius-sm` ; cartes, items de nav, piste des tabs, menus `radius-md` ; panneau, fenêtre, dialogues `radius-lg` ; tags, kbd, cases `radius-xs`.
- **Bordures** de 1 px partout. Une carte cliquable passe à `border-strong` et à `surface` au survol, sans se soulever.
- **Ombres** : `shadow-sm` seulement pour le panneau, l'item de nav actif et l'onglet actif ; `shadow-pop` pour ce qui flotte (menu, dialogue, toast). Les cartes n'ont pas d'ombre.

## Styles

Zinc est un **socle** : composants, comportements, accessibilité, rôles de couleur. Un **style** en donne l'allure : contours, coins, relief, police, densité. Une app, ou une seule de ses zones, choisit le sien avec un attribut ; l'accent, le neutre et le mode se règlent à part.

- **Calmes** : Panneau (par défaut, sans attribut), `net`, `tempere`, `silent`.
- **Expressifs** : `autocollant` (avec une intensité `doux`), `trame`, `atelier`.
- **Pour l'écrit seulement** : `gazette`, `croquis`, `surligneur`. Tous les autres styles servent aux apps et à l'écrit.
- **En réserve** : des pistes dessinées, à construire seulement sur demande.

Le catalogue, `docs/styles.md`, dit à quoi sert chacun, quand l'éviter et ce qu'il change. Les valeurs de forme citées dans ce guide (coins de 6 / 8 / 12, contrôles de 32, bordures de 1 px, ombres rares) sont celles de Panneau : un style peut les redéfinir. Tout ce qui touche au sens, au contenu et à l'accessibilité vaut pour tous.

**Clair et sombre, toujours** : chaque style existe dans les deux modes, pour les apps comme pour l'écrit, sans exception.

Compromis assumé de Silent : le contour des champs passe sous 3:1, compensé par un focus bien visible. Une app qui doit tenir ce seuil partout prend un autre style.

## Donner une identité propre à une app

Toutes les apps partagent Zinc, mais elles ne doivent pas toutes avoir la même tête. La règle : **une seule base, des réglages par app**, jamais une copie modifiée du système.

**Par défaut, une nouvelle app applique Zinc tel quel** : style Panneau, thème par défaut, police `display` = `sans`. On ajuste ensuite, seulement si l'app le demande.

Les réglages, du plus marquant au plus discret :

1. **La structure.** Le choix de la navigation et de l'organisation des pages (barre latérale, rail d'icônes, barre supérieure, liste / détail, panneau d'outil en bas…). C'est ce qui donne le plus l'impression de changer d'environnement.
2. **La police `display`.** Une police propre à l'app, pour le titre de page et le nom de l'app seulement ; le texte courant reste en `sans`. Elle reste sobre et lisible : pas de police fantaisie, pas de script, une seule par app.
3. **Le thème par défaut.** Un accent et une température de neutre (pur, ardoise, chaud, teinté) propres à l'app. Ce n'est qu'une valeur de départ : l'utilisateur garde la main sur le thème.
4. **Le style.** Panneau, ou un autre style du catalogue, pour toute l'app ou une zone.
5. **Un élément signature.** Un motif tiré du métier de l'app, qui revient d'une page à l'autre (une façon d'afficher les références, les chiffres, les statuts, un panneau d'outil…), construit avec les composants et les tokens existants.
6. **La voix.** La marque de l'app, le ton des textes, les états vides.

Règles :

- Changer **deux ou trois réglages** par app, pas tous. Pour qu'une app se sente vraiment différente, toucher au moins à la structure ou à la police `display`.
- Ne **jamais** changer : le comportement des composants, la grille de 4 px, les hauteurs de contrôle, les états (focus, survol, désactivé), les seuils de contraste, les exceptions de forme. (Un style de Zinc peut redéfinir hauteurs et contours : c'est un choix du système, pas d'une app.)
- Ne **jamais** réintroduire ce que le système exclut : verre dépoli, reflets, dégradés décoratifs, emoji, polices fantaisie.
- Techniquement, le profil d'une app tient dans une petite feuille posée après Zinc : `data-style` sur `<html>` si besoin, `--font-display`, les graines du thème par défaut (passées à `initTheme`), et les styles de l'élément signature. Aucun composant n'est copié. Exemple dans « Utiliser Zinc dans une app ».

## Espacement et densité

- Grille de 4 px : `space-1` à `space-8`.
- Contrôles à `control-md` (32 px) par défaut, `control-sm` (28 px) dans une barre d'outils ou une ligne de tableau, `control-lg` (36 px) pour la recherche principale.
- Panneau : padding `space-5` / `space-6`. Carte : padding `space-4`. Écart entre sections : `space-8`.

## Composants et exceptions

| Composant | Forme |
| --- | --- |
| Boutons, champs | `radius-sm`, `control-md` |
| Tabs | piste `surface-muted` en `radius-md` ; onglet actif posé en `surface` avec `border` et `shadow-sm` |
| Barre de recherche | **exception** : pilule `radius-full`, `control-lg` ; le raccourci garde à droite la même marge que l'icône à gauche |
| Interrupteur, case | `switch-width` × `switch-height`, pilule ; case `checkbox-size`, `radius-xs` ; éteints en `border-control`, cochés en aplat `accent` |
| Menu, liste déroulante | `surface`, `border`, `radius-md`, `shadow-pop` ; items `control-md`, `radius-sm`, survol `surface-muted` |
| Chips de statut | **exception** : pilule `radius-full`, avec point de couleur : l'état d'un objet dans l'interface |
| Badges | rectangle teinté `radius-sm`, filet et encre du ton, sans point : un mot coloré dans un texte, un tableau, une liste. Ni une chip, ni un tag |
| Encadrés | fond teinté, filet et icône du ton, `radius-md` ; la note suit l'accent ; jamais de liseré seul |
| Bloc de code, terminal | `code-bg`, cadre `border-strong`, `radius-md`, barre `surface-subtle` avec icône, nom et langage |
| Tags | `radius-xs`, fond `surface-muted`, sans point : ils classent, ils ne signalent rien |

## Disposition

Le système n'impose pas de disposition : **chaque page choisit la sienne selon son contenu**, et une même app en mélange plusieurs. La planche **Dispositions** montre quatre organisations courantes comme repères, pas comme modèles obligatoires : sidebar + contenu, rail + panneau, barre supérieure + contenu centré, liste / détail.

## Iconographie

- **Lucide** (déjà utilisé par Zorg et CortX), trait de 2, 16 px dans les contrôles, 14 px dans les chips.
- Les icônes prennent la couleur du texte voisin (`currentColor`) ; seule l'icône de l'item actif passe en `accent-text`.
- Pas d'emoji dans l'interface.

## Contenu et ton

- Français par défaut (Zorg), anglais accepté pour les outils de dev déjà en anglais (CortX) ; une app ne mélange pas les deux.
- Phrases courtes, casse de phrase (« Nouveau projet », pas « Nouveau Projet »). Verbe d'abord sur les boutons : « Créer », « Importer », « Lancer tout ».
- Placeholders utiles : « Rechercher un projet… », « Aller à… (vue, projet) ».

## États et accessibilité

- Focus clavier : anneau `focus-ring` de 2 px plein, décalé de 2 px, sur tout élément interactif.
- Désactivé : opacité 0,5, pas de changement de couleur.
- Contrastes vérifiés dans les deux modes : texte ≥ 4,5:1 sur les quatre plans, contours de contrôle et focus ≥ 3:1. Un test du dépôt (`bun test`) le vérifie pour chaque préréglage d'accent, chaque neutre et les deux modes, et sur un balayage de couleurs libres.
