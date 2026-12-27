<!-- Zinc · Écrit 1.4.0 — copie générée par scripts/build-plugin.ts du dépôt Zinc. NE PAS MODIFIER : changer le dépôt (tokens.json, src/, scripts/skills/), puis bun run ecrit && bun run plugin -->

<!-- Généré depuis styles/ par scripts/build-styles.ts. Ne pas modifier : changer styles/<id>/, puis bun run styles -->

# Les styles de Zinc

Zinc est un socle : les mêmes composants, les mêmes comportements, les mêmes rôles de couleur. Un **style** en change l'allure (contours, coins, relief, police, densité) sans toucher au reste. L'accent, le neutre et le mode restent un réglage à part : tout style suit n'importe quel thème, en clair et en sombre.

Le style par défaut est **Panneau**. Images pour choisir : `references/styles-app.jpg`, `references/styles-ecrit.jpg` et `references/styles-schemas.jpg`.

**Un schéma se fait dans tous les styles**, ceux d'app compris : il prend le style du document, de la page ou de l'app qui le montre. Demandé seul, il est en Panneau (S1J).

**Calmes** : l'interface s'efface derrière le contenu.

| Style | `data-style` | Supports | Pour | À éviter |
| --- | --- | --- | --- | --- |
| **Panneau** — le Zinc classique : nav posée sur le fond, contenu dans un panneau surélevé. | aucun (défaut) | app et écrit | tout, par défaut : outils, tableaux de bord, documents, lettres | rien |
| **Net** — bordures fines, aucune ombre, pas de panneau. | `net` | app et écrit | un outil très sobre, dense, où tout doit être rangé | une app qu'on veut chaleureuse |
| **Tempéré** — coins plus doux, Plus Jakarta Sans et Outfit, ombres minimales. | `tempere` | app et écrit | une app plus douce, plus personnelle | un écran très dense |
| **Silent** — Panneau sans traits : aplats au lieu de contours, tout un peu plus petit. | `silent` | app et écrit | une app de lecture ou d'écriture, qui doit se faire oublier | une app qui doit tenir 3:1 sur le contour des champs |

**Expressifs** : l'interface a du caractère et se remarque.

| Style | `data-style` | Supports | Pour | À éviter |
| --- | --- | --- | --- | --- |
| **Autocollant** — chaque élément est un sticker : forme encre, liseré blanc épais, tranche d'accent décalée. | `autocollant` | app et écrit | une app perso qu'on ouvre avec plaisir, un outil autour du jeu, une présentation qui doit marquer | un document formel, un écran avec des dizaines de lignes serrées |
| **Trame** — la BD imprimée : contour encre, trame de points, couleur qui déborde du trait. | `trame` | app et écrit | un projet créatif, un support de cours ou d'atelier, une app légère | un document formel, un écran plein de petits contrôles |
| **Atelier** — le plan d'atelier : papier millimétré, trait fin, repères d'angle, et des hachures sur ce qui est actif. | `atelier` | app et écrit | un outil technique, une app de réglages ou de suivi, un dossier d'architecture, une notice | une app chaleureuse, un texte littéraire |

Autocollant a une intensité de plus, `data-intensity="doux"` (Doux) : le panneau blanc de Zinc revient, l'effet se concentre sur ce qui est actif ou cliquable. Pour une app ouverte toute la journée.

**Pour l'écrit** seulement, sur demande.

| Style | `data-style` | Supports | Pour | À éviter |
| --- | --- | --- | --- | --- |
| **Gazette** — la une d'un journal : romain de presse, lettrine, filets doubles, titres centrés. | `gazette` | écrit | un article, un rapport qui se lit d'une traite, un journal de version, un long texte | une documentation technique, un texte plein de code ou de tableaux larges |
| **Croquis** — dessiné au feutre : traits irréguliers, numéros entourés, hachures, titres à la main. | `croquis` | écrit | un atelier, un brouillon à discuter, un support de cours, une note d'idées | un document formel ou définitif, un texte dense |
| **Surligneur** — l'accent passe en coup de surligneur, en Figtree, sur neutre chaud. | `surligneur` | écrit | une note, une fiche de révision, un document qu'on veut plus manuel | tout, sauf demande explicite |

## Panneau

Le Zinc classique, défini dans le socle : une app ou un document sans `data-style` est en Panneau.

- **App** : nav posée directement sur `bg`, contenu dans un panneau `surface` à coins de 12 px ; contrôles de 32 px ; item actif en petite carte ; onglets segmentés ; Hanken Grotesk.
- **Écrit** : numéros de section en étiquettes d'accent, en-têtes de tableau teintés, encadrés à la couleur de leur ton.
- À garder pour tout ce qui est formel : lettre, dossier, document envoyé à une administration ou à un client.

## Net

Pas de panneau surélevé : la nav a son fond `surface` et un filet, le contenu est posé sur `bg`. Coins 6 / 8 / 10, item actif en `accent-soft`, onglets rectangulaires collés, cartes `surface` sans ombre.

À l'écrit : filets d'un pixel partout, tableaux quadrillés, numéros sur un trait d'accent, slides plein cadre.

## Tempéré

La coquille de Net, avec des coins 8 / 12 / 14, le texte en Plus Jakarta Sans et les titres en Outfit. Cartes et bouton secondaire portent `shadow-sm`.

À l'écrit : titres en Outfit, numéros en pastilles douces, encadrés teintés sans contour, tableaux et code à coins de 14.

## Silent

La coquille Panneau sans traits, inspirée du navigateur Dia : panneau tenu par un filet d'ombre de 0,5 px, titres de groupe en casse normale, nav de 208 px, contrôles de 28 (recherche 32), texte de 13. Recherche, bouton secondaire, onglets et cartes deviennent des aplats tirés de `text` à 3–10 %. Les statuts se réduisent à un point et un mot.

Compromis assumé : le contour des champs est à 45 % de `border-control` et passe sous 3:1. Le focus, lui, est très visible (contour `focus-ring` et halo d'accent de 3 px).

À l'écrit : numéros gris sans étiquette, tableaux sans cadre, aplats très légers. L'accent se réduit à un point sur la couverture.

## Autocollant

Le *sticker UI* des interfaces de jeu, tiré de la recette d'un curseur : une forme encre, un liseré blanc de 3 px, une tranche d'accent décalée de 7 px, un second liseré, une ombre douce.

- **App, en clair** : une planche gris soutenu, sans panneau (le liseré blanc a besoin d'un fond plus foncé que lui). Item de nav actif et bouton principal en encre avec la tranche d'accent ; cartes découpées qui se soulèvent au survol ; statuts en autocollants pleins, chacun avec son symbole.
- **App, en sombre** : l'interface de jeu de nuit. Fond à points, panneau cerné de blanc, et l'accent réservé à ce qui est choisi : aplat, vide, puis liseré.
- **Intensité `doux`** : le panneau blanc revient, contrôles de 34 px, statuts en texte. L'effet reste sur la nav, les boutons, les onglets et le survol.
- **Écrit** : le texte reste posé sur du blanc ; l'effet va aux repères (étiquettes de section, encadrés, tableaux, intercalaires).
- **Schéma** : blocs découpés et posés, titres de zone en étiquettes encre.

La tranche suit l'accent du thème : teal, rose, violet, tout fonctionne. `--st-relief` et `--st-plat` portent la recette ; un élément signature d'app peut les réutiliser. Sur le fond gris, `text-muted`, `text-faint` et `accent-text` sont remontés d'un cran pour rester lisibles : un texte discret posé dans le panneau garde 4,5:1.

## Trame

Une planche de BD imprimée un peu de travers.

- **App** : page blanche, cases cernées de 2,5 px d'encre, trame de points qui monte du bas de la nav. Le contour d'un bouton est vide et sa couleur est posée à côté, décalée de 5 px ; elle se recale au survol. Onglets en intercalaires, statut « en cours » tramé.
- **En sombre**, le trait passe au blanc, le reste suit.
- **Écrit** : titres posés sur une bande tramée, citations en bulles, chiffres clés à la couleur décalée, tableaux à traits épais.
- Bricolage Grotesque, 450 à 800.
- **Schéma** : une page de cases, titres en cartouches, couleur décalée du trait.

La trame sert au décor et aux grands aplats, jamais sous un paragraphe.

## Atelier

Une planche de dessin industriel.

- **App** : fond en papier millimétré, zones marquées par des équerres aux quatre angles, traits d'un pixel à l'encre, aucun coin rond. Ce qui est actif est hachuré à l'accent, comme une pièce vue en coupe. Le titre de page est coté.
- **En sombre**, le même plan passe en trait clair sur fond encre, comme un tirage.
- **Écrit** : numéros de section cerclés comme les repères d'une nomenclature, encadrés en pointillés, tableaux quadrillés, cartouche au pied de la couverture.
- IBM Plex Sans Condensed, 400 à 700.
- **Schéma** : la vraie planche. Équerres, cotes effilées, coupe hachurée sur le bloc mis en avant, légende en cartouche.

Le quadrillage reste sur le fond : jamais sous un paragraphe. Les hachures disent « actif », elles ne décorent pas.

## Gazette

Un texte mis en page comme un article de presse.

- Titre centré sous un filet double, chapeau en italique, lettrine au premier paragraphe.
- Aucune boîte : les encadrés, les citations et les tableaux tiennent entre des filets.
- Numéros de section en italique. L'accent est une encre d'appoint, en trait épais sous le surtitre et le choix actif.
- **En sombre**, le papier passe à l'encre, les filets au blanc.
- Newsreader, romain et italique. Le code garde JetBrains Mono.
- **Schéma** : une gravure. Colonnes entre filets, italique, cadre double.

La meilleure option pour lire longtemps. Moins à l'aise quand le code ou les tableaux prennent le dessus.

## Croquis

Une page de carnet, au feutre.

- Tout ce qui s'annote est à la main : titres, surtitres, encadrés, légendes, en-têtes de tableau, slides. **Les paragraphes restent en Hanken Grotesk** : une page entière en manuscrit fatigue.
- Contours irréguliers, numéros entourés, aplats hachurés, titre surligné d'un trait en biais.
- **En sombre**, c'est un tableau noir : le feutre passe à la craie.
- Patrick Hand pour la main, Hanken Grotesk pour le texte.
- **Schéma** : le style le plus dessiné. Contours et liens à main levée, hachures, noms manuscrits.

Le style dit « c'est une ébauche ». À éviter dès que le document est définitif.

## Surligneur

Titres soulignés d'un coup de surligneur, numéros sans étiquette, encadrés sans cadre, tableau à trait épais et total surligné. Figtree, coins 4 / 6 / 8. Aller avec le neutre `chaud`. Le schéma, les graphiques et les slides suivent. Écrit seulement, et seulement sur demande explicite.

## En réserve

Des styles dessinés mais **pas intégrés** : ils n'ont ni feuille, ni `data-style`, et rien à entretenir. Images : `references/styles-reserve.jpg` (figées, avec les maquettes). Ne pas les proposer d'office ; les citer si la demande s'en approche, et les construire seulement si l'utilisateur le demande. Pour un besoin ponctuel (une app, une présentation), s'en inspirer dans le profil de l'app ou le bloc sur mesure du document suffit. Pour en faire un vrai style : `styles/README.md`, en partant de sa maquette dans `styles/reserve/maquettes/`.

| Style | L'idée | Pour |
| --- | --- | --- |
| **Topo** | carte de randonnée : courbes de niveau, cadre gradué, étapes reliées par un sentier balisé | une app de suivi, de voyage ou de projet, un guide pas à pas. Le premier à ressortir |
| **Affiche** | grille suisse : aucune boîte, filets épais, titres immenses | l'écrit : une présentation, une couverture |
| **Laiton** | Art déco : filets doublés, losanges, éventail, tout centré | l'écrit : une invitation, une couverture |
| **Couture** | pièces de tissu surpiquées, écussons, fermeture éclair | une app familiale ou un atelier |
| **Formes** | Bauhaus : cercle, carré, quart de rond ; chaque état a sa forme | une affiche, une page d'accueil |
| **Console** | interface en mode texte : cadres titrés, vidéo inverse, crochets | un outil qui doit ressembler à un terminal |
| **Cartouche** | console 16 bits : angles en escalier, police matricielle | une app ou un support autour du jeu rétro |
| **Oblique** | bandes inclinées, coupes en biais, énergie de menu de jeu | une app autour du jeu |
| **Capsule** | tout en pilules, doux et compact | une petite app compagnon |
| **Boîtier** | la façade d'un appareil : touches, voyants, gravures | un lecteur, un tableau de commande |
