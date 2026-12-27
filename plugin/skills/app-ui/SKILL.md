---
name: "app-ui"
description: "Skill sur demande uniquement. Applique le design système Zinc à l'interface d'une app (React, Vite, Tailwind et shadcn/ui ou non) : brancher le paquet @zinc/ui, la coquille Panneau, le thème réglable, les composants zn-, le profil de l'app, puis noter dans le CLAUDE.md de l'app qu'elle utilise Zinc. À utiliser SEULEMENT quand l'utilisateur parle de Zinc pour une app (« utilise Zinc », « en style Zinc », « passe l'app sur Zinc », « avec zinc:app-ui ») ou quand le CLAUDE.md du projet dit que l'app utilise Zinc. Ne jamais l'appliquer de soi-même à une app : chaque app peut avoir son propre style. Pas pour un document, une page explicative, une documentation ou un schéma : skills documents, pages, doc-site, diagrams."
---

# Zinc dans une app

Zinc est le design système des apps de l'utilisateur : tokens, moteur de thème, composants React stylés par des
classes `zn-`, couche shadcn/ui. Il vit dans le dépôt `ALXS-GitHub/Zinc` et se consomme comme le paquet
`@zinc/ui`, qui exporte ses sources (TypeScript et CSS) : le build de l'app (Vite) les compile. Ce skill fait deux
choses : **brancher** Zinc sur une app, puis **travailler** dans une app qui l'utilise déjà.

> **Sur demande uniquement.** L'utilisateur a des apps avec d'autres styles. Ce skill ne s'applique que s'il parle
> de Zinc pour cette app, ou si le `CLAUDE.md` du projet dit qu'elle utilise Zinc. Une app sans l'un ni l'autre
> garde son style : au plus, proposer Zinc en une phrase.

## 1. Les références

Toutes sont des copies du dépôt Zinc, à jour avec ce skill. Les lire **au moment où elles servent**, pas toutes
d'avance.

| Fichier | Quand le lire |
| --- | --- |
| `references/utilisation.md` | **toujours, avant de brancher** : installation, feuilles CSS, thème, composants, couche shadcn, styles, profil |
| `references/guide.md` | avant de dessiner un écran : principes, couleur, typographie, coquille, identité d'une app, densité, états |
| `references/composants/<Nom>.md` | avant d'utiliser ou d'imiter ce composant (Button, Field, Menu, Shell, Tabs, Card, Badge, Switch, Couleurs, Styles) |
| `references/planches/Dispositions.md` | pour disposer le contenu d'un panneau (grille de cartes, tableau, formulaire, liste et détail) |
| `references/styles.md`, avec l'image `references/styles-app.jpg` | pour choisir un style : à quoi sert chacun, quand l'éviter, ce qu'il change |
| `references/catalogue.md` | seulement pour du texte rédigé dans l'app (aide, changelog) : classes de l'annexe écrite, sous `.zn-prose` |

Une fois le paquet installé, les mêmes documents sont aussi dans `node_modules/@zinc/ui/docs/`.

## 2. Brancher Zinc sur une app

1. **Lire l'app.** Gestionnaire de paquets (bun, pnpm, npm), React (19 requis), Vite, Tailwind v4, composants
   shadcn (ont-ils des `data-slot` ? sinon la couche shadcn ne les touche pas), feuille CSS d'entrée, langue de
   l'interface, monorepo ou non.
2. **Installer `@zinc/ui`**, avec le gestionnaire de l'app :
   - le dépôt Zinc est cloné à côté (`ls ../Zinc`, ou plus haut dans un monorepo) → `bun add @zinc/ui@file:../Zinc`
     (le chemin relatif depuis le dossier du paquet) ;
   - sinon, depuis git → `bun add @zinc/ui@github:ALXS-GitHub/Zinc#<commit>` (un commit précis plutôt que
     `main`). Le dépôt est **privé** : dans une session cloud, il faut qu'il soit accessible à la session. Si
     l'installation échoue faute d'accès, le dire et s'arrêter là : ne jamais recopier les fichiers de Zinc dans
     l'app.
3. **Brancher les styles** dans la feuille d'entrée, dans cet ordre : `tailwindcss` (si Tailwind),
   `@zinc/ui/zinc.css`, `@zinc/ui/shadcn.css` (si shadcn), puis le profil de l'app.
4. **Thème** : `useZincTheme()` à la racine (avec les graines par défaut de l'app s'il y en a), `ThemeSettings`
   dans les réglages (libellés traduits si l'app n'est pas en français), `themeBootScript()` dans un `<script>`
   en tête de `index.html` contre le flash clair → sombre.
5. **Coquille** : `Shell` › `Sidebar` (`SidebarBrand`, `NavItem`…) + `Panel` › `PageHeader`. Remplacer la mise en
   page existante plutôt que l'emballer ; la disposition dans le panneau reste libre.
6. **Composants** : remplacer les composants maison ou shadcn sans `data-slot` par leur équivalent Zinc (tableau
   de `utilisation.md`) ; les composants shadcn v4 restent et prennent les mesures Zinc par la couche.
7. **Style.** Si l'utilisateur en a nommé un, le poser (`data-style` sur `<html>`, et sa feuille
   `@zinc/ui/styles/<id>.css` importée après `shadcn.css`). Sinon, pour une **nouvelle** app,
   lui montrer `references/styles-app.jpg`, dire en une phrase lequel irait et pourquoi (`references/styles.md`), et le
   laisser choisir ; sans réponse, Panneau. Pour une app **existante**, garder son style : ne proposer que s'il en
   parle. Changer d'avis plus tard ne coûte qu'un attribut et une ligne d'import.
8. **Profil**, seulement si l'utilisateur veut une identité propre à l'app : `profil.css` après Zinc
   (`--font-display`, élément signature fait de tokens) et graines par défaut du thème. Sinon, Zinc tel
   quel.
9. **Noter dans le `CLAUDE.md` de l'app** (le créer s'il n'existe pas, sinon ajouter la section), pour que les
   sessions suivantes le sachent sans ce skill :

   ```md
   ## Design : Zinc

   Cette app utilise le design système Zinc (`@zinc/ui`, dépôt ALXS-GitHub/Zinc). Toute interface passe par les
   composants Zinc (ou shadcn v4, que la couche `@zinc/ui/shadcn.css` aligne) et les tokens : aucune couleur, aucun
   coin, aucune taille en dur. Style : `<panneau, autocollant…>`. Profil de l'app : `<chemin du profil, ou « aucun, Zinc tel quel »>`.
   Référence : skill `zinc:app-ui`, sinon `node_modules/@zinc/ui/docs/utilisation.md` et `docs/composants/`.
   ```

10. **Vérifier** (section 4).

## 3. Travailler dans une app Zinc

Les règles qui comptent le plus ; le détail est dans `guide.md`.

- **Que des tokens.** Aucune couleur, aucun coin, aucune taille en dur : `var(--…)`, ou leurs utilitaires
  Tailwind (`bg-surface`, `text-text-muted`, `border-border-control`, `h-control-md`…). En Tailwind, l'aplat
  d'accent s'écrit `bg-primary` (`bg-accent` est un fond de survol, comme dans shadcn).
- **Trois plans** : coquille `bg`, panneau `surface`, cartes `surface-subtle` avec `border`. C'est le fond qui
  sépare les zones, pas les ombres.
- **Un seul accent**, pour l'action principale et l'état actif ; `accent-text` quand il devient texte ou icône.
  Les couleurs d'état ne servent qu'aux états, et chaque état porte aussi un mot ou une icône.
- **Les pilules sont des exceptions** : recherche, chips de statut, interrupteurs. Rien d'autre n'est rond.
- **Typographie** : Hanken Grotesk partout, `mono` pour afficher du code ou une référence, jamais dans un champ.
  Pas de titre en couleur d'accent.
- **Ne jamais** : redéfinir un token de couleur, changer les hauteurs de contrôle ou les seuils de contraste,
  copier un composant Zinc pour le modifier, ajouter dégradés, verre dépoli, emoji en guise d'icônes ou cartes à
  bordure gauche colorée.
- **Il manque quelque chose à Zinc** (un composant, un token, un style) : le construire dans l'app avec les
  tokens existants, et signaler à l'utilisateur qu'il pourrait rejoindre le dépôt Zinc. Ne pas modifier
  `node_modules`.
- Une app ne mélange pas les langues : libellés de `ThemeSettings` compris.

## 4. Vérifier

- Le build et le typecheck de l'app passent.
- Lancer l'app et regarder les écrans touchés, **en clair et en sombre** (capture si possible) : trois plans
  visibles, accent seulement sur l'action principale et l'état actif, aucun composant resté à l'ancien style.
- Chercher les couleurs en dur introduites (`#`, `rgb(`, `hsl(`, couleurs nommées) dans les fichiers modifiés.
- Dire ce qui reste : composants maison non remplacés, écrans pas encore passés sur Zinc.
