---
name: "doc-site"
description: "Crée une petite documentation HTML de plusieurs pages, avec barre latérale, recherche, sommaire de page et mode sombre, dans le style Zinc (coquille de Zinc : navigation sur le fond, contenu dans un panneau) : en un seul fichier pour une petite doc, en un fichier par page pour une grosse. Même style que documents et pages. À utiliser quand l'utilisateur demande une petite documentation, la doc d'un outil, d'une config ou d'un projet perso, un wiki personnel, ou un ensemble de pages à consulter par morceaux. Pour la vraie documentation d'un projet (versionnée avec le code, publique, à plusieurs contributeurs), proposer plutôt un vrai outil (Starlight, Docusaurus). Pour un document rédigé à lire d'une traite, même long (dossier, rapport, note), utiliser documents. En cas de doute entre les deux, demander à l'utilisateur avant de commencer."
---

# Doc-site

Une doc est **un dossier source** : un `site.json` (titre, navigation, options) et une page HTML par sujet, écrite
avec les composants de Zinc · Écrit. `scripts/build.py` l'assemble en **un seul fichier** (petite doc) ou en **un
fichier par page** (grosse doc), injecte le style et le moteur, et contrôle le tout. On n'écrit que le contenu des
pages.

> **Portée.** Ce skill sert à produire de petites documentations pour l'utilisateur : la doc d'un outil perso,
> d'une config, une doc de passation ou de référence interne. Pour la **vraie documentation d'un projet** —
> versionnée avec le code, relue en PR, publique ou destinée à d'autres contributeurs —, passer par un vrai
> outil de documentation (Starlight, Docusaurus, VitePress…) et le proposer à l'utilisateur plutôt que ce skill.

> **Le style commun.** `references/ecrit.md` est le guide de Zinc · Écrit, le même dans les skills d'écriture
> (`documents`, `pages`, `doc-site`, `diagrams`, `slides`) : thèmes et options, accent, mode sombre, écran étroit, règles des
> composants, graphiques, principes. Le lire avant de choisir un thème ou une option, ou de créer un composant qui manque ; les classes exactes sont dans `references/catalogue.md`.

## 1. Doc-site, documents ou pages ?

| | **documents** | **pages** (sur demande) | **doc-site** (ce skill) |
|---|---|---|---|
| On le… | **lit** du début à la fin | **parcourt** à l'écran | **consulte** par morceaux |
| C'est | un texte rédigé, façon Word | une page visuelle | une documentation de plusieurs pages |
| Exemples | dossier d'architecture, rapport, note | comparatif, explication visuelle | doc d'une app, d'un outil, d'une config |

Ce skill quand l'utilisateur parle de **documentation**, de **doc d'une app, d'un outil, d'une config**, de
**wiki** ou de **site de doc**, ou si le contenu réunit **plusieurs sujets à consulter séparément**. Un document
long reste un document (`documents`) : la longueur ne fait pas une doc-site. **En cas de doute, demander dans le
chat avant de commencer.**

## 2. Les exemples

| Exemple | Montre |
|---|---|
| `examples/harness-claude` | Petite doc (7 pages) en **un seul fichier** : groupes de navigation, schéma `diagrams` en figure légendée, liens entre pages, étapes numérotées avec terminal, dépliable. |
| `examples/zorg-cli` | Doc d'un outil (8 pages) en **un fichier par page** : beaucoup de commandes, tableaux de référence, encadrés, conseils pour agents. |

Chaque exemple a ses captures dans `dist/png/` (clair, et `-dark` pour le sombre). **Regarde les PNG de
l'exemple le plus proche, puis lis ses pages** avant d'écrire : une nouvelle doc doit avoir l'air de sortir de la
même série.

## 3. Méthode

1. **Le plan de la doc d'abord** : la liste des pages (une page = un sujet qu'on consulte seul), rangées en 2 à
   5 groupes (« Démarrer », « Guides », « Référence »…). La première page est la vue d'ensemble.
2. **Copie `templates/site/`** vers le dossier de la doc (`ma-doc/`), complète `site.json`, crée une page par
   sujet à partir de `pages/page.html`. Format exact : `references/reference.md`.
3. **Écris les pages** avec les composants de `references/catalogue.md` (Zinc · Écrit, commun avec `documents`
   et `pages`) — et seulement eux. Un `<h1>` par page, un chapeau `p.zn-lead`, des `<h2>` sans numéro pour la
   découper, des liens `href="@page"` entre pages.
4. **Construis et contrôle** (le script est dans le dossier de ce skill) :
   ```
   python <dossier-du-skill>/scripts/build.py <ma-doc> --png
   ```
   Corrige chaque point listé et relance jusqu'à `Contrôle : OK`.
5. **Regarde les PNG** (`ma-doc/dist/png/`) avec la liste du §5 ; `--png --dark` pour le mode sombre.
6. **Livre** (§6).

## 4. Rédiger

Une page de doc **explique** : c'est du texte rédigé, que le code, les tableaux et les encadrés viennent appuyer.
Une page qui ne serait qu'une suite de blocs de code et de tableaux est une fiche de référence, pas une doc — le
contrôle refuse une page avec moins de 80 mots de texte rédigé, ou plus de blocs que de texte.

- **Une page = un sujet**, assez courte pour être lue en quelques minutes ; une page qui s'allonge se coupe en deux.
- **Chaque page commence par un `p.zn-lead`**, puis un ou deux paragraphes qui situent le sujet : à quoi il sert,
  quand on en a besoin, comment il s'articule avec le reste. Le nom du groupe s'affiche seul au-dessus du titre.
- **Chaque section (`h2`) commence par du texte** : ce que la section explique, avant le code ou le tableau. Un
  bloc de code est annoncé (« la commande suivante… ») et, si besoin, commenté après.
- **Expliquer le pourquoi** : pourquoi une option existe, pourquoi une limite, ce qui se passe si on se trompe.
- **Les composants ont un usage** (voir `catalogue.md`) : commandes → terminal `figure.zn-code.zn-code-term`
  (une ligne `$ commande`, `PS> commande` en PowerShell) ; fichier → `figure.zn-code` avec son nom ; marche à
  suivre → `<ol>` dont chaque `li` commence par `<b>Action.</b>` ; référence → `table.zn-table` ; avertissement →
  `.zn-callout` (note, conseil, attention, important), au plus un ou deux par page, avec un titre qui dit de quoi
  il s'agit ; état ou disponibilité dans un tableau → `.zn-badge` ; contenu secondaire → dépliable
  `.zn-steps > details.zn-step`. Pas de chiffres clés ni de cartes pour présenter ce qui s'écrit en une phrase.
- **La vue d'ensemble** dit ce qu'est le sujet, montre un schéma s'il y a 4 éléments reliés ou plus (skill
  `diagrams`, `render.py --pour site.json`, dans une `figure.zn-figure` légendée), ou un schéma en cartes (`.zn-flow`)
  pour une idée simple, et oriente vers les pages principales par des liens dans le texte.
- **Des éléments sur mesure, s'ils aident à comprendre ou à utiliser** — ou si l'utilisateur en demande : un
  schéma interactif, une petite animation qui montre un enchaînement, un sélecteur qui affiche la commande
  selon le système, une démo d'un composant… Ils s'écrivent dans `custom.css` et `custom.js`, à la racine du
  dossier de la doc, avec les tokens de Zinc seulement, et restent **dans le cadre d'une documentation**. Pas de
  quiz, de jeu, de compte à rebours, d'effet décoratif ni de mise en scène marketing.
- **Des liens** entre pages (`href="@page"`) là où le lecteur en a besoin.
- **Français soigné** : espaces fines insécables avant `: ; ! ?` et dans les guillemets « ».
- **Le style** : Zinc tel quel, accent jaune, par défaut. Options dans `site.json › options` : `"tone":
  "epure"` (repères au gris) ou un autre accent (`"accent": "bleu"`…) si l'utilisateur le demande.
  Un autre **style** (`"style": "net"`, `"tempere"`, `"silent"`, `"autocollant"`, `"trame"`, `"atelier"`, `"gazette"` ou `"croquis"`), sur demande : si l'utilisateur veut quelque chose de
  plus marqué sans le nommer, montre-lui `references/styles-ecrit.jpg` et laisse-le choisir (`references/styles.md`).
  `"style": "surligneur"` **seulement sur demande explicite**.

## 5. Relire les PNG

- [ ] Posée à côté de l'exemple choisi, la doc a l'air de la même série : navigation sur le fond, contenu dans
      le panneau, item actif en petite carte avec son point d'accent.
- [ ] La navigation se lit comme une table des matières : groupes clairs, titres courts.
- [ ] Chaque page se lit comme un texte qui explique ; le code et les tableaux sont annoncés et commentés.
- [ ] Chaque page tient son sujet, commence par un chapeau, et a au moins deux `h2` si elle est longue.
- [ ] Les couleurs disent quelque chose (un ton par encadré, l'accent pour les repères) ; pas d'encadré décoratif.
- [ ] Rien ne déborde ; les commandes du terminal ont leur invite.
- [ ] En sombre (`--dark`), tout bascule ; rien ne reste clair par erreur.

## 6. Livrer

- **Pour l'ouvrir** : `ma-doc/index.html`, un raccourci généré vers la doc construite. Les fichiers de
  `pages/` sont des sources sans style : ne jamais les donner comme la doc à ouvrir.
- **Un seul fichier** : `ma-doc/dist/<nom>.html`, autonome, à partager tel quel.
- **Un fichier par page** : `ma-doc/dist/site/`, à ouvrir avec `index.html` ou à héberger tel quel.
- **Poste local** : ouvre la sortie dans le navigateur (Windows : `Invoke-Item` ; macOS : `open` ; Linux :
  `xdg-open`) et donne le chemin complet. Le dossier source (`site.json`, `pages/`) est à garder : c'est lui
  qu'on modifie pour faire évoluer la doc.
- **claude.ai** : lance `build.py` normalement (le bac à sable a un navigateur) et présente la sortie. Sans
  exécution de code possible, préviens que la doc n'a pas pu être construite.
- **Dans la réponse** : 2 ou 3 phrases sur ce que couvre la doc, et le plan des pages.

## 7. Faire évoluer une doc

Modifier ou ajouter des pages dans `pages/` (et `site.json`), puis relancer `build.py` : `dist/` est entièrement
régénéré, avec le style et le moteur actuels. On ne modifie jamais `dist/` à la main.

Une doc écrite avant décembre 2026 (thème « classique », classes `lead`, `callout k-…`, `pre.code`, `steps`) ne se
reconstruit plus telle quelle : `build.py` signale ses anciennes classes ; les remplacer par celles du catalogue.

## Entretien du skill

À lire seulement pour modifier le skill, pas pour écrire une doc.

- **Le style** (tokens, composants communs et leur catalogue, polices, coloration, comportements communs, outils
  Python) vient du dépôt **Zinc**, dont ce skill fait partie : `assets/design/`, `scripts/dstools.py`,
  `references/catalogue.md` et `references/ecrit.md` sont des copies générées par `bun run plugin`. Ne jamais les modifier.
- **La coquille et le moteur** propres aux docs : `assets/site.css` (tokens `var(--…)` seulement, contrôlé par
  `bun run plugin`) et `assets/site.js`. Un composant utile à d'autres supports va dans Zinc, pas ici.
- Après toute modification : reconstruire les exemples (`python scripts/build.py examples/<doc> --png`, puis
  `--png --dark`), relire les PNG (et l'écran étroit à 390 px), puis monter la version du plugin
  (`plugin/.claude-plugin/plugin.json`), commiter et pousser le dépôt Zinc.
