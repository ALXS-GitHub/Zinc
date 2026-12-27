---
name: "pages"
description: "Skill sur demande explicite uniquement. Crée une page visuelle et interactive, sous forme de fichier HTML local dans le style Zinc de l'utilisateur (Zinc · Écrit : panneau sur fond gris-bleu, Hanken Grotesk, accent jaune), pour expliquer ou documenter un sujet précis (fonctionnement d'un système, plan à décider, comparatif). À utiliser SEULEMENT quand l'utilisateur nomme ce skill (« pages », « avec le skill pages ») ou demande explicitement une page visuelle pour expliquer ou documenter quelque chose dans son style. Ne jamais l'utiliser de soi-même, ni pour une page web, un site, une landing page, une application, un artefact claude.ai ou un document : ce sont un projet de code, l'outil Artifact, ou les skills documents et doc-site. En cas de doute, ne pas l'utiliser ; au plus, le proposer en une phrase."
---

# Pages explicatives sur mesure

Une page est **un fichier HTML autonome conçu pour son sujet**, dans le style **Zinc · Écrit** : la page est un
panneau blanc posé sur le fond gris-bleu de Zinc, en Hanken Grotesk, avec l'accent jaune pour les repères. Elle n'a
pas de plan imposé : un parcours se montre en étapes dépliables, un plan en jalons datés, un comparatif en options
filtrables, une interface en maquette. On l'écrit à partir de `templates/page.html` ; `scripts/render.py` injecte le
style commun (`assets/design/`, copié depuis le dépôt Zinc, dont ce skill fait partie), la mise en page et le moteur
(`assets/page.css`, `assets/page.js`), puis contrôle le tout.

> **Skill sur demande.** Ce skill ne se déclenche que si l'utilisateur le demande : il nomme « pages », ou demande
> explicitement une page visuelle pour expliquer ou documenter quelque chose dans son style. Le mot « page » seul
> ne suffit pas. Une page web, un site, une landing page, une application → projet de code ou outil Artifact ;
> un document → `documents` ; une documentation → `doc-site`. En cas de doute, ne pas l'utiliser ; au plus, le
> proposer en une phrase (« Je peux aussi en faire une page visuelle avec le skill pages, si tu veux. »).

> **Le style commun.** `references/ecrit.md` est le guide de Zinc · Écrit, le même dans les skills d'écriture
> (`documents`, `pages`, `doc-site`, `diagrams`, `slides`) : thèmes et options, accent, mode sombre, écran étroit, règles des
> composants, graphiques, principes. Le lire avant de choisir un thème ou une option, ou de créer un composant qui manque ; les classes exactes sont dans `references/catalogue.md`.

## 1. Pages, documents ou doc-site ?

| | **documents** | **pages** (ce skill) | **doc-site** |
|---|---|---|---|
| On le… | **lit** du début à la fin | **parcourt et manipule** à l'écran | **consulte** par morceaux |
| C'est | un texte rédigé, façon Word, A4 | une page sur mesure, interactive si utile | une documentation de plusieurs pages |
| Exemples | dossier d'architecture, rapport, note | explication interactive, plan à décider, comparatif | doc d'une app, d'un outil |

Ce skill **seulement** quand l'utilisateur le nomme ou demande explicitement une page visuelle pour expliquer ou
documenter un sujet (voir l'encadré ci-dessus). « Un document », « un rapport » vont à `documents` ; « une
documentation » à `doc-site`. **En cas de doute, demander avant de commencer.**

### Pages ou artefact ?

L'**artefact** est l'outil natif de claude.ai : une page web publiée et hébergée sur claude.ai. Ce skill produit
autre chose : **un fichier HTML local, dans le style de l'utilisateur**, qu'il garde, versionne et partage.

- L'utilisateur dit **« artefact »**, **« publie »**, **« page web »**, **« site »**, ou veut un lien claude.ai →
  outil **Artifact**, pas ce skill.
- Il nomme **pages**, ou demande explicitement une page visuelle **pour expliquer ou documenter** quelque chose,
  dans son style → ce skill.
- Une **page web**, un **site**, une **landing page**, une **application** → un projet de code, ou l'outil
  Artifact s'il parle d'artefact ; jamais ce skill.
- Il veut les deux (« une page dans mon style, publiée en artefact ») → ce skill produit le fichier, puis
  l'outil Artifact le publie.
- Doute → demander : « un fichier dans ton style, ou un artefact publié sur claude.ai ? »

## 2. Les exemples

| Exemple | Montre |
|---|---|
| `examples/zorg-acces-donnees` | Explication : « En bref », schéma S1J dessiné en SVG qui cède la place à un schéma en cartes sur téléphone, étapes dépliables, onglets de code, encadré Attention, questions en accordéon, chiffres clés. |
| `examples/plan-schemas-integres` | Plan à décider : chiffres clés en ligne, bascule avant/après (avec des blocs `data-theme` clair et sombre), schéma de flux en SVG sur mesure, jalons datés, tableau des risques avec badges, verdict. |
| `examples/comparatif-docs-telephone` | Comparatif : maquette de téléphone, options filtrables avec jauges, option recommandée en teinte d'accent, tableau de synthèse, recommandation. |

**Regarde les PNG, puis lis le HTML de l'exemple le plus proche**, y compris son `page-custom` : c'est là que se
voit la liberté attendue.

## 3. Méthode

1. **La question de la page**, en une phrase : ce que le lecteur doit comprendre ou décider. Elle devient le
   chapeau (`.zn-lead`) ; la conclusion va dans l'encadré « En bref ».
2. **La forme qui sert cette question.** Pour chaque section, choisis l'outil qui montre le mieux son contenu :
   les **composants communs** de Zinc (`references/catalogue.md` : encadrés, badges, code, tableaux, étapes,
   onglets de code, chiffres clés, schéma en cartes, graphiques simples…) et les **outils propres aux pages**
   (`references/reference.md` : cadre, sommaire, onglets de contenu, avant/après, filtres, questions, jalons,
   maquettes, verdict). S'il manque quelque chose — une interaction propre au sujet, un graphique, une maquette —
   crée-le dans `page-custom` (et `page-script`) : les éléments sur mesure sont les bienvenus.
3. **Copie `templates/page.html`** et écris. Le mode de base est **une seule colonne dans le panneau, sans
   sommaire latéral** ; le sommaire est un élément en plus, à n'ajouter que si l'utilisateur le demande ou si la
   page est vraiment longue.
4. **Finalise et contrôle** :
   ```
   python <dossier-du-skill>/scripts/render.py <fichier.html> --png
   ```
   Corrige chaque point listé jusqu'à `Contrôle : OK`.
5. **Relis le PNG** (§5), puis `--png --dark` (sombre) et `--png --narrow` (écran étroit) ; ouvre le fichier pour
   essayer les interactions.
6. **Si la page doit aussi exister en PDF** (à envoyer, à imprimer) : `--pdf`, puis relis-le (§5 bis).
7. **Livre** (§6).

## 4. Le style

Le style est **Zinc · Écrit**, commun à `documents`, `pages`, `doc-site`, `diagrams` et `slides` : on ne le redéfinit pas, on
l'utilise. Les règles qui comptent le plus pour une page :

- **Aéré et net.** Une colonne de lecture dans le panneau, de l'espace entre les sections, des filets fins, des
  coins de 6 à 8 px (12 pour le panneau). Pas d'ombres appuyées, pas de dégradés, pas d'emoji en guise d'icônes.
- **Chaque section a une phrase d'ouverture** (`.section-lead` ou un paragraphe) qui dit ce qu'elle montre, puis
  l'outil, puis le commentaire qui en tire quelque chose. Le texte relie ; il ne disparaît pas.
- **Les numéros de section** sont posés par le moteur dans une étiquette jaune (`.no-numbers` sur `.page-main` pour
  les retirer). Les sous-titres `h3` restent sans numéro ; `h4` est un petit titre en capitales.
- **Pas d'informations en cases** : métadonnées en une ligne (`.zn-meta`), chiffres clés en une ligne sous un filet
  (`.zn-figures`), jamais de grands chiffres dans des cartes.
- **De la couleur qui a un sens** : l'accent jaune pour les repères (numéros, légendes, puces, ce qu'on recommande),
  les tons d'état pour les encadrés et les badges (note = l'accent, conseil vert, attention orange, important
  rouge). Un **badge** colore un mot dans un texte ou un tableau ; une **chip** (pilule à point) donne l'état d'un
  objet ; un **tag** classe sans couleur.
- **L'interactivité sert la compréhension** : déplier pour le détail, basculer pour comparer, filtrer pour trier.
  Jamais d'animation décorative.
- **Invente ce que la demande appelle.** Un simulateur avec curseurs, une carte cliquable, une frise, un graphique
  dessiné en SVG, un quiz, un tableau triable… est le bienvenu dès qu'il sert le sujet mieux qu'un outil existant.
- **Sur mesure, mais dans le thème** : `page-custom` n'utilise que des tokens de Zinc (`var(--surface)`,
  `var(--border)`, `var(--accent-tint)`, `var(--success-ink)`… liste dans `references/catalogue.md`, « Créer un
  composant »). La page suit ainsi l'accent, l'épuré, le sombre et l'impression. Une couleur écrite en dur est
  refusée par le contrôle.
- **Schémas** : un schéma simple (plusieurs sources vers une cible) en cartes `.zn-flow` ; un schéma d'architecture
  avec le skill `diagrams` (`render.py --pour <page>` : il prend le style de la page), ou dessiné en SVG avec les
  tokens. Un schéma large a sa version en cartes pour le
  téléphone : `.wide-only` sur le schéma, `.narrow-only` sur les cartes.
- **Options**, sur `<html>` : `data-tone="epure"` (les touches jaunes passent au gris), `data-numbering="simple"`
  (« 1. » sans étiquette), `data-accent="bleu"` (autre accent : `teal`, `bleu`, `violet`, `vert`, `rose`,
  `graphite`). Un autre **style** (`data-style="net"`, `"tempere"`, `"silent"`, `"autocollant"`, `"trame"`, `"atelier"`, `"gazette"`, `"croquis"`), sur demande : si l'utilisateur veut quelque chose de
  plus marqué sans le nommer, montre-lui `references/styles-ecrit.jpg` et laisse-le choisir (`references/styles.md`).
  **Surligneur** (`data-style="surligneur" data-neutral="chaud"`) seulement s'il le demande explicitement. Par défaut : rien, c'est Zinc avec le jaune.
- Tout en français, typographie française (espaces fines avant `: ; ! ?`, guillemets « »).

## 5. Relire le PNG

- [ ] La forme de la page sert son sujet : on comprend sa structure au premier coup d'œil.
- [ ] Chaque section s'ouvre par une phrase et se referme par ce qu'il faut en retenir.
- [ ] L'ensemble respire : pas de blocs collés, pas de contours lourds, pas de chiffres en cases.
- [ ] Les interactions marchent (onglets, dépliables, bascules, filtres) ; à l'impression, tout est visible.
- [ ] En sombre (`--png --dark`), rien ne reste clair par erreur : tout passe par les tokens.
- [ ] En écran étroit (`--png --narrow`, 500 px) : une colonne, rien ne dépasse, le schéma S1J est remplacé par
      ses cartes.

## 5 bis. La version PDF

`render.py page.html --pdf` produit `page.pdf` (A4, toujours en clair). Si l'utilisateur annonce un PDF, **écris
la page pour le papier dès le départ** : sur papier, on ne clique pas.

**Tout ce qui se cache à l'écran doit apparaître dans le PDF.** C'est déjà prévu par le moteur, `ecrit.js` et
`page.css`, à condition de rester dans leurs outils :

| À l'écran | Dans le PDF |
|---|---|
| Étapes (`.zn-steps`), questions en accordéon, autres `details` | toutes ouvertes |
| Onglets de code (`.zn-codetabs`) et de contenu (`.tabs`) | toutes les variantes à la suite, chacune sous son nom |
| Avant / après (`.compare`) | tous les états à la suite, chacun sous son titre (`data-state`) |
| Filtres (`.filterable`) | tous les éléments |
| Schéma en cartes (`.narrow-only`) | remplacé par le schéma large (`.wide-only`) |

- Un élément interactif **inventé dans `page-custom`** (curseur, carte cliquable, quiz…) n'a pas cette
  garantie : ajoute-lui une règle `@media print` qui montre tout son contenu, avec un titre pour chaque variante.
- **Pas de texte qui parle de l'interaction** : « cliquez », « ouvrez chaque étape », « basculez ci-dessous » n'ont
  pas de sens sur papier. Écris « voici les deux façons… », « chaque étape donne… ».
- Un bloc en `data-theme="dark"` s'imprime en clair (le sombre est réservé à l'écran).

**Pas de grands trous.** Un bloc qui ne tient pas en bas de page part en entier à la page suivante et laisse un
vide. `page.css` laisse donc se couper les gros blocs (étapes, questions ; les tableaux entre deux lignes) et garde
entiers les petits (code, encadrés, figures, une étape, une ligne de tableau) ; un titre ne reste jamais seul en bas
de page ; le code revient à la ligne. Pour un bloc sur mesure :

- grand (plus d'un tiers de page) : `break-inside: auto` en impression ;
- petit : `break-inside: avoid` ;
- un cadre qui entoure plusieurs variantes (comme les onglets) : retire-le en impression, sinon il s'étire sur
  plusieurs pages.

**Relire le PDF**

- [ ] `render.py` affiche la ligne « Trous » : aucune page (sauf la dernière) remplie à moins de 70 %. Sinon,
      trouve le bloc repoussé et laisse-le se couper, ou réduis-le.
- [ ] Planche des pages (PyMuPDF, ~40 dpi, côte à côte) : chaque onglet, état et étape est là, avec son titre.
- [ ] Le texte caché à l'écran est bien dans le PDF (cherche une commande d'une étape repliée dans le texte du PDF).
- [ ] Pas de pied de page seul sur la dernière page.

## 6. Livrer

- **Fichier** : dans le dossier de travail, ou dans le projet si l'utilisateur veut le garder. Autonome (polices,
  style et moteur embarqués), il s'ouvre hors ligne et se partage tel quel. Il ne devient un artefact claude.ai que
  si l'utilisateur le demande explicitement.
- **Poste local** : ouvre le HTML (Windows : `Invoke-Item` ; macOS : `open` ; Linux : `xdg-open`) et donne le
  chemin complet. Ne pas livrer les PNG de relecture.
- **PDF demandé** : livre les deux, le HTML (interactif) et le PDF (à envoyer), après la relecture du §5 bis. Après
  toute modification du HTML, régénère le PDF.
- **claude.ai** : lance `render.py` normalement et présente le HTML. Sans exécution de code, préviens que le
  rendu n'a pas pu être vérifié.
- **Dans la réponse** : ce que montre la page, en deux ou trois phrases, et ce qu'on peut y manipuler.

## 7. Mettre à jour une page existante

`render.py page.html` remet une page au niveau du style et du moteur actuels sans toucher à son contenu, ni à son
`page-custom` (motifs acceptés : `"dossier/*.html"`). Une page écrite avant le style Zinc (thème « classique »,
classes `summary`, `xsteps`, `metrics`, `tag k-…`, `pre.code`) est signalée par le contrôle : la laisser telle
quelle, ou la migrer vers les classes du catalogue.

## Entretien du skill

À lire seulement pour modifier le skill.

- **Le style** (tokens, composants communs, polices, coloration, comportements communs, outils Python) ne se
  modifie **que dans le dépôt Zinc** (annexe « Écrit »), puis `bun run plugin` le
  redistribue : `assets/design/`, `scripts/dstools.py`, `references/catalogue.md` et `references/ecrit.md` sont des copies générées, à ne
  jamais modifier.
- **La mise en page et le moteur des pages** : `assets/page.css` (uniquement des tokens `var(--…)` : `bun run plugin`
  refuse toute couleur en dur) et `assets/page.js`. Un nouvel outil propre aux pages s'y ajoute, se documente dans
  `references/reference.md` et s'utilise dans un exemple ; un composant utile aussi aux documents ou à la doc-site
  va dans le dépôt Zinc.
- Après toute modification : `python scripts/render.py "examples/*.html" --png`, relire les PNG, puis `--dark`,
  `--narrow` et `--pdf` sur un exemple (ligne « Trous », planche des pages ; supprimer ensuite les PDF et les
  captures de relecture des exemples), puis monter la version du plugin
  (`plugin/.claude-plugin/plugin.json`), commiter et pousser le dépôt Zinc.
