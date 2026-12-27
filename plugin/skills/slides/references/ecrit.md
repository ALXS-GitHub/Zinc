<!-- Zinc · Écrit 1.4.0 — copie générée par scripts/build-plugin.ts du dépôt Zinc. NE PAS MODIFIER : changer le dépôt (tokens.json, src/, scripts/skills/), puis bun run ecrit && bun run plugin -->

# Écrit — l'annexe de Zinc pour ce qui s'écrit

Zinc est d'abord le design système des **apps**. Cette annexe l'étend à tout ce qui **s'écrit** : documents A4, pages explicatives, petites documentations (doc-site), schémas, présentations, lettres, fiches mémo, emails. Elle reprend le langage de Zinc (plans, coins, polices, jaune d'accent) et l'adapte à la lecture.

> **Source de vérité : ce dépôt.** Les tokens sont dans `tokens.json`, les composants communs dans `src/styles/components.css` (badge, encadré, bloc de code, chip, tag, touche), ceux de l'écrit dans `src/ecrit/ecrit.css`, le catalogue des classes dans `docs/ecrit/catalogue.md`. `bun run ecrit` en tire le **paquet** `ecrit/` (thème, composants, polices, catalogue et ce guide), que `bun run plugin` recopie tel quel dans les skills `documents`, `pages`, `doc-site`, `diagrams` et `slides` du plugin Claude `zinc` (`plugin/`, dans ce dépôt) ; ce guide y devient `references/ecrit.md`, la référence commune de ces skills. Aucun skill n'a sa propre copie modifiée du style. Il n'y a qu'un design système, celui de ce dépôt, et une seule vitrine, l'artefact « Zinc ».

## Les supports

Tous partagent le même thème et les mêmes composants ; ce qui change, c'est le support.

| Support | Skill | Ce qui lui est propre |
| --- | --- | --- |
| **Document** A4 | `documents` | texte plus petit (`print-body`, 14 px), page de garde, sommaire, en-tête et pied de page, sections numérotées, figures et tableaux légendés, notes, annexes. Toujours clair. |
| **Page** explicative | `pages` | pour l'écran : plus large, texte plus grand (`doc-body`, 15 px), étapes qui se déplient, onglets de code, chiffres clés. Clair ou sombre. |
| **Doc-site** | `doc-site` | la coquille de Zinc : navigation posée sur `bg`, contenu dans un panneau `surface` à `radius-lg`, séparé par `shell-gap` ; recherche en pilule ; sommaire de page à droite ; sélecteur Auto / Clair / Sombre. Titres de section sans numéro, en-tête de tableau sans teinte. Clair ou sombre. |
| **Schéma** | `diagrams` | **dans tous les styles**, celui du livrable qui le reçoit ; demandé seul, Panneau en S1J (traits fins). SJ pour lire de loin. Cartes (`zn-flow`) pour une idée simple dans une page. |
| **Présentation** 16:9 | `slides` | la page à l'échelle 2 : slides de 1920 × 1080, panneau à coins de 24 px sur le fond, rien sous 24 px ; intercalaires sombres ; mode présentation, PDF une slide par page. Voir « Présentations ». Sur claude.ai, le type Slides suit les mêmes règles. |
| **Lettre, fiche mémo, email** | `documents`, ou à la main | voir « Autres formats ». |

## Thèmes et options

| | Quand | Polices | Signature |
| --- | --- | --- | --- |
| **Zinc** | par défaut | Hanken Grotesk · JetBrains Mono | numéros de section en étiquettes d'accent en mono, petits titres en capitales espacées, cadres à 8 px ; en-têtes de tableau, légendes et numéros à l'accent |
| **Zinc épuré** (`data-tone="epure"`) | sur demande | idem | les mêmes formes ; numéros, légendes, en-têtes de tableau, puces et guillemet passent au gris. Seule l'étiquette de section garde l'accent |
| **Numéro simple** (`data-numbering="simple"`) | option | idem | « 4. Sauvegarde » : numéro à l'accent suivi d'un point, sans étiquette |
| **Surligneur** (`data-style="surligneur"`, `data-neutral="chaud"`) | sur demande explicite | Figtree · JetBrains Mono | l'accent comme un surligneur : titres surlignés à mi-hauteur, total de tableau surligné, encadrés sans icône |
| **Net** (`data-style="net"`) | sur demande | Hanken Grotesk · JetBrains Mono | des filets d'un pixel, tableaux quadrillés, aucune ombre |
| **Tempéré** (`data-style="tempere"`) | sur demande | Outfit · Plus Jakarta Sans · JetBrains Mono | coins doux, ombres légères, encadrés sans contour |
| **Silent** (`data-style="silent"`) | sur demande | Hanken Grotesk · JetBrains Mono | aucun contour, numéros gris sans étiquette, l'accent en un seul point |
| **Autocollant** (`data-style="autocollant"`) | sur demande | Hanken Grotesk · JetBrains Mono | étiquettes encre à tranche d'accent, encadrés et tableaux à contour encre, intercalaires de nuit |
| **Trame** (`data-style="trame"`) | sur demande | Bricolage Grotesque · JetBrains Mono | la case de BD : contours encre, numéros en médaillon, bandes tramées sur les couvertures |
| **Atelier** (`data-style="atelier"`) | sur demande | IBM Plex Sans Condensed · JetBrains Mono | le plan d'atelier : numéros cerclés, traits fins, cotes, cartouche de couverture ; pour un dossier technique |
| **Gazette** (`data-style="gazette"`) | sur demande | Newsreader · JetBrains Mono | l'article de presse : filets doubles, lettrine, titres centrés, aucune boîte ; pour lire longtemps |
| **Croquis** (`data-style="croquis"`) | sur demande | Patrick Hand · Hanken Grotesk · JetBrains Mono | au feutre : titres et annotations à la main, paragraphes en police normale ; pour une ébauche ou un atelier |

**Le style ne se devine pas.** Par défaut, un écrit est en Panneau (le Zinc de ce guide), et tout ce qui est formel le reste : lettre, dossier, document envoyé à un client ou à une administration. Les autres se prennent quand l'utilisateur les nomme, ou quand il demande quelque chose de plus marqué : lui montrer alors `styles/apercus/ecrit.jpg` et le laisser choisir. Dans tous, l'effet va aux repères ; le texte reste posé sur du blanc.

**L'accent se change** (`<html data-accent="bleu">`, ou n'importe quelle couleur par le moteur de thème) : tout ce qui est « à l'accent » suit, y compris la **note** (fond, filet, titre et icône), les étiquettes de titre, les en-têtes de tableau, les légendes, les puces et les chiffres clés. Le jaune reste l'accent par défaut.

**Clair et sombre, toujours.** Tout écrit, dans tout style, se lit dans les deux modes à l'écran. Pages et doc-sites suivent l'appareil ; documents, présentations et lettres s'ouvrent en clair, avec une bascule Clair / Sombre. En sombre : les valeurs sombres de Zinc (`bg` `#0a0c10`, `surface` `#15171b`, cartes `#181b1f`, filets `#292c30`, texte `#edeef0`) ; l'accent passe à `#facc15`, assez clair pour servir de texte. Les encadrés gardent leur couleur sur un fond teinté sombre ; le code est posé sur le plan le plus profond (`code-bg` = `surface-sunken`). Il suit le réglage de l'appareil, ou `<html data-mode="dark|light">`. **L'impression est toujours claire.**

**Écran étroit** (sous 640 px) : la navigation de la doc-site passe dans un tiroir, le sommaire de page se replie sous le titre, le panneau garde ses coins avec une marge de 6 px. Les pages passent sur une colonne, titres plus petits. Rien ne dépasse : le code revient à la ligne, les tableaux défilent dans leur cadre, les onglets passent sur deux lignes, un schéma S1J cède la place à sa version en cartes.

## L'accent à l'écrit

Le moteur de thème dérive de l'accent quatre tokens de plus que pour une app :

| Token | Rôle | Défaut (clair) |
| --- | --- | --- |
| `accent` | **aplat** : étiquette de section, étape ouverte, total surligné. Texte posé dessus : `on-accent` | `#f5c518` |
| `accent-mark` | **marque** vive : numéros de liste et de titre simple, « Tableau 4. », chiffres clés, puces, guillemet. Toujours en gras à côté d'un texte à l'encre : ~2:1 sur blanc, il se voit mais ne se lit pas seul | `#e9ba00` |
| `accent-text` | l'accent quand il porte un **mot à lire** : surtitre, petit titre, lien survolé | `#856900` |
| `accent-tint` | **teinte** opaque : fond d'une note, en-tête de tableau, bloc mis en avant d'un schéma, badge accent | `#fff2cf` |
| `accent-line` | **filet** de la teinte : bordure d'une note, d'un badge, d'un bloc mis en avant | `#f5da8c` |
| `accent-ink` | **encre** sur la teinte : titre et icône d'une note, texte d'un badge accent (≥ 4,5:1) | `#795f02` |

- **Pas de gros aplats** : un bloc mis en avant prend la teinte avec son filet, jamais l'aplat plein.
- **États** : une note est à l'accent ; conseil reste vert (`success-*`), attention orange (`warning-*`), important rouge (`danger-*`), pour qu'un état ne se confonde jamais avec l'accent. Chaque ton a sa teinte, son filet et son encre (`*-tint`, `*-line`, `*-ink`), plus foncée que la couleur d'état d'une app pour tenir 4,5:1 sur la teinte.

## Composants et règles

| Sujet | Règle |
| --- | --- |
| Titres | numéro de section dans une **étiquette** d'accent (mono), sous-section dans une étiquette teintée ; **numéro simple** en option. Petit titre (h4) en capitales espacées, `accent-text` |
| Encadrés | **Teinté** (note courte) ou **Bandeau** (encadré long), à la couleur de leur ton, avec icône. Jamais de liseré seul sur le côté |
| Badges et chips | deux composants différents. Le **badge** (rectangle teinté, `radius-sm`, sans point) colore un mot dans un texte, un tableau, une liste : « Bêta », « fait », « v1.2 ». La **chip** (pilule avec point) donne l'état d'un objet dans une interface. Le **tag** classe, sans couleur |
| Code | toujours **clair** en clair (`code-bg` = `surface`), cadre à 8 px, barre de titre `surface-subtle` avec icône, nom et langage ; terminal compris ; même bloc dans les apps |
| Listes | puces et numéros à l'accent (`accent-mark`), numéros en gras suivis d'un point, sans case autour |
| Légendes | « Tableau 4. », « Figure 3. » en `accent-mark` gras (encre en épuré), sans étiquette ; tableau légendé au-dessus, figure en dessous |
| Citation | un petit guillemet à l'accent et le texte, sans bloc ni barre |
| Tableaux | **Panneau** à en-tête teinté (gris en épuré) ; **Filets** pour les comptes et les montants (filets d'accent, ou d'encre en épuré) ; **Surligné** dans le thème Surligneur. Jamais d'en-tête en aplat plein |
| Métadonnées | jamais en rangée de cases : une ligne de texte (« Alexis Munch · 30 novembre 2026 · version 1.2 »), ou le pied de page |
| Chiffres clés | jamais de grands chiffres dans des cases : une ligne sous un filet, « **22** tables protégées · **3** contrôles par requête », le chiffre en gras à l'accent |
| Page de garde | sobre : marque et type en haut, titre, chapeau, petit filet d'accent, une ligne auteur · date · version ; diffusion et statut en pied de page |
| Schémas | le **style du livrable**, en clair et en sombre (`diagrams --pour`) ; seul, Panneau en **S1J** ; **SJ** pour lire de loin ; **Cartes** en HTML pour une idée simple. Le bloc mis en avant prend `accent-tint` et `accent-line` ; les natures de bloc ont leurs tons propres, indépendants de l'accent : données `schema-data-*` (vert-sarcelle), modèle d'IA `schema-ai-*` (violet), à compléter `schema-todo-*` (ambre, en pointillé) ; la couleur d'accent se change à la demande |
| Formules | en ligne, centrées et numérotées (1), ou dans un encadré pour une formule clé ; en **MathML** (affiché par le navigateur, sans script ni police à embarquer) |
| Graphiques | voir plus bas |

## Une base, pas un carcan

Ces composants sont à reprendre tels quels dans la plupart des cas, en respectant leurs standards (coins, couleurs d'état, contrastes, typographie, numérotation). Mais la liste n'est pas fermée.

- **Un composant qui manque se crée**, avec les règles du thème : mêmes coins, mêmes tons, même accent, mêmes polices, uniquement des tokens. On ne force pas une information dans un tableau ou un encadré qui ne lui va pas.
- **Un composant peut s'adapter** à un document ou à la demande, surtout ses couleurs : un schéma en bleu, un document sans accent (épuré), un tableau plus dense.
- **Le style évolue** : un composant réussi, ou une adaptation qui revient souvent, rejoint ce dépôt (puis `bun run ecrit` et la synchro des skills).

## Code

Fond `code-bg` dans un cadre `border-strong` à 8 px, barre `surface-subtle` avec une icône (fichier ou terminal), le nom et le langage. Coloration (classes Prism `.token.*`, ou `tok-*` à la main) :

| Élément | Token | Clair |
| --- | --- | --- |
| mot-clé | `code-keyword` | violet `#7c3aed` |
| chaîne | `code-string` | jaune foncé `#8a6d00` |
| nombre | `code-number` | orange `#b45309` |
| fonction, option de commande | `code-function` | bleu `#1d4ed8` |
| clé YAML, type | `code-type` | sarcelle `#0f766e` |
| commentaire | `code-comment` | gris `#6a6d71`, italique |
| invite `$` | `accent-text`, gras ; commande en gras, sortie en `text-muted`, « ok » en `success-ink` | |

Toutes dépassent 4,5:1 sur `code-bg`, en clair comme en sombre (vérifié par `bun test`).

## Graphiques

| Rôle | Tokens |
| --- | --- |
| Séries, dans cet ordre, sans jamais les faire tourner | `series-1` jaune `#e5ad00`, `series-2` bleu ardoise `#4361a8`, `series-3` sarcelle `#0f9480`, `series-4` terre cuite `#cc5a3a`, `series-5` violet `#8061bd` |
| Contexte, périodes passées | `series-context` gris `#cdd1d6` |
| Une grandeur (carte de chaleur) | de `surface-muted` à `series-1`, en paliers de `color-mix` |
| Au-dessus, au-dessous d'une référence | `series-4` et `series-2`, zéro en gris |

La palette passe le contrôle des daltonismes (écart d'au moins 10,8 entre voisines) ; un nuage de points s'arrête à trois séries. `series-1` est à ~2:1 sur blanc : un graphique jaune a toujours sa légende, ses valeurs ou son tableau. Le gris porte le contexte, le jaune ce qui compte. Barres de 18 px au plus, bout arrondi à 3 px ; barres classées, répartition et jauges sur un rail fin de 6 à 10 px ; traits de 2 px ; points de 8 px cerclés de `surface` ; grille presque invisible (`border`) ; légende dès deux séries ; un chiffre seulement là où il compte ; le texte reste à l'encre, jamais à la couleur de la série. **Pas de camembert** (une répartition ou des barres classées), **pas de double axe**. La palette des séries ne suit pas l'accent : elle est validée telle quelle.

## Les coins, comme Zinc

| Thème | Échelle | Où |
| --- | --- | --- |
| Zinc | 4 · 6 · 8 · 12 px | étiquettes, touches, tags 4 ; badges et boutons 6 ; encadrés, code, tableaux, étapes 8 ; panneau de la doc-site 12 |
| Surligneur | 4 · 6 · 8 px | badges 4, numéros d'étape 6, blocs 8 |

## Présentations

Une présentation est la page d'un document **à l'échelle 2**, projetée : chaque slide fait 16:9 (1920 × 1080), un panneau `surface` à coins de 24 px (`radius-lg` × 2) posé sur le fond `bg` avec 24 px de marge. Elle se fait avec le skill `slides` (fichier HTML et PDF) ; sur claude.ai, le type Slides suit les mêmes règles.

| Élément | Règle |
| --- | --- |
| En-tête | en haut, l'**étiquette** de la partie (`accent`, numéro en mono) et le petit titre en capitales (`text-muted`) ; le titre à 68 px, l'idée en une phrase à 32 px (`text-soft`) |
| Pied | discret, en mono `text-faint` : le titre du deck et la partie à gauche, le numéro « **07** / 92 » à droite |
| Taille | **rien sous 24 px**, pour être lu du fond de la salle ; les composants de l'écrit entrent agrandis ×2 |
| Couverture et fin | petit titre en `accent-text`, titre à 112 px, chapeau, **trait d'accent**, une ligne auteur · date en bas |
| Intercalaire de partie | **en sombre** (bloc `data-theme="dark"`, aux valeurs de Zinc, à l'écran comme dans le PDF) : grande étiquette, titre, « au programme » en une ligne sous un filet d'accent |
| Notion | une idée par slide : titre qui la dit, deux à quatre points numérotés (numéros en `accent-mark`), un encadré « À retenir » en bas |
| Grand énoncé | une phrase à 76 px, la fin soulignée d'un trait d'accent |
| Chiffres clés | sur une ligne sous un filet d'accent, chiffres en `accent-mark`, sans case |
| Citation | un guillemet d'accent et la phrase à 60 px, sans bloc ni barre |
| Schéma, graphique, tableau, code, comparaison | les composants de l'écrit, agrandis : S1J légendé, graphiques de l'écrit, tableau Panneau, code clair, deux encadrés Bandeau |

- **Une idée par slide.** Ce que l'orateur dit en plus va dans les notes, pas sur la slide.
- Pas de cartes pour présenter une liste, pas de gros chiffres dans des cases, pas de blocs colorés pleins.
- Le deck s'ouvre en clair, même sur un appareil en mode sombre, avec ses intercalaires sombres ; la bascule ou la touche M le passe en sombre. Pas de style Surligneur.

## Autres formats

| Format | Règle |
| --- | --- |
| **Lettre** | à gauche, l'expéditeur, l'objet et le texte ; alignés sur la marge de droite, le destinataire à hauteur de fenêtre, le lieu et la date, la signature sous un petit trait d'accent. Objet, référence et pièces jointes avec leur libellé en petites capitales |
| **Fiche mémo** | une page, deux colonnes, sections numérotées en étiquettes ; commande en mono à gauche, effet à droite ; un filet d'accent sous le titre |
| **Email** | un message écrit à quelqu'un : objet qui dit la demande, salutation, contexte en une phrase, la demande en gras, les détails en liste, l'échéance, une formule courte, une signature (petit trait d'accent, nom, rôle et téléphone). Police du lecteur (Segoe UI, Arial), aucune autre couleur |

## Principes

- **Simple, classique, moderne**, jamais « généré par IA » : pas de dégradés décoratifs, pas de verre dépoli ni de reflets, pas d'emoji en guise d'icônes, pas de police fantaisie.
- **De la couleur qui a un sens** : l'accent pour les repères, les tons d'état pour les encadrés et les badges, la coloration du code ; le décor reste neutre.
- **Ni tout rond, ni tout carré** : l'échelle de coins de Zinc.
- **Pas d'informations en cases** : métadonnées et chiffres clés s'écrivent en ligne.
- `text` à 12:1 au moins sur `surface` ; tout texte coloré à 4,5:1 au moins sur son fond. Rien ne dépend de la teinte seule : la légende d'un schéma ou d'un graphique nomme chaque couleur.
- Typographie française : espaces fines insécables avant `: ; ! ?` et dans les guillemets « », espace insécable dans « tableau 4 » et « 48 h ».

## Historique

- **Explorations 1 à 3** (catalogue « Écrit », validé le 6 décembre 2026) : le style d'alors des skills, puis quatre directions jaunes (Zinc papier, Surligneur, Signal, Carnet). Zinc papier est devenu Zinc, Surligneur le thème annexe ; de Carnet sont venus les encadrés teintés avec icône. Mise au point des encadrés, du code clair, des tableaux, des titres, des formules et des graphiques.
- **Intégration dans Zinc** (6 décembre 2026) : les valeurs sombres reprennent celles de Zinc ; les jaunes de l'écrit dérivent de l'accent par le moteur de thème ; la recherche de la doc-site redevient une pilule ; les schémas passent en Hanken Grotesk ; badge, encadré et bloc de code rejoignent le cœur de Zinc (le bloc de code clair sert aussi aux apps).
- **Présentations** (10 décembre 2026) : la planche Slides du catalogue « Écrit » rejoint Zinc, avec le skill `slides` ; le catalogue « Écrit » est retiré, il n'y a plus qu'un design système.
