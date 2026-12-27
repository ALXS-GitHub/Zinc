# Zinc

Un **socle de design système** : des composants, un moteur de thème et des règles communes, sur lesquels se posent plusieurs **styles**. Il sert aux interfaces d'app et à tout ce qui s'écrit : documents, pages, petites docs, schémas, présentations. Ce dépôt en est la **source de vérité** : tokens, moteur de thème, styles, composants React, styles de l'écrit et guides. La vitrine (artefact Design System sur claude.ai) est générée depuis ce dépôt par `/design-sync` et ne se modifie pas à la main.

- **Guide** : [docs/guide.md](docs/guide.md) (principes, couleur, typographie, coquille, identité d'une app).
- **Styles** : [docs/styles.md](docs/styles.md), le catalogue pour choisir ; [styles/README.md](styles/README.md) pour en écrire un.
- **Utiliser Zinc dans une app** : [docs/utilisation.md](docs/utilisation.md) (installation, styles, thème, couche shadcn, profil d'app).
- **Composants** : [docs/composants/](docs/composants/).
- **Écrit** (documents, pages, doc-site, schémas) : [docs/ecrit/guide.md](docs/ecrit/guide.md) et le [catalogue des classes](docs/ecrit/catalogue.md).
- **Démo publique** : https://alxs-github.github.io/Zinc/ (composants d'app et styles, spécimen de l'écrit, un exemple par skill), reconstruite à chaque poussée sur `main`.

## En bref

```sh
bun add @zinc/ui@file:../Zinc
```

```css
@import "tailwindcss";
@import "@zinc/ui/zinc.css";
@import "@zinc/ui/shadcn.css";
```

```tsx
import { Shell, Sidebar, NavItem, Panel, PageHeader, Button, useZincTheme } from "@zinc/ui";
```

## Le dépôt

| Chemin | Contenu |
| --- | --- |
| `tokens.json` | toutes les valeurs (source unique) |
| `scripts/build-tokens.ts` | génère `src/socle/tokens.css` et `src/tokens/tokens.gen.ts` |
| `src/theme/` | moteur de thème : trois graines → tokens `color`, application sur `:root`, persistance |
| `src/socle/` | polices, base, composants `zn-` : ce que tous les styles partagent |
| `styles/<id>/` | **un dossier par style** : fiche, tokens de forme, règles pour les apps et pour l'écrit |
| `scripts/build-styles.ts` | génère `src/styles/` (CSS et miroir shadcn), le catalogue TypeScript et `docs/styles.md` |
| `styles/apercus/` | les images pour choisir, faites avec les vrais composants (`bun run apercus`) |
| `src/tailwind/shadcn.css` | couche qui branche Zinc sur shadcn/ui et Tailwind v4 |
| `src/components/` | composants React (Radix pour le comportement, tokens pour le style) |
| `src/ecrit/ecrit.css` | annexe écrite : titres numérotés, listes, citation, notes, légendes, tableaux, chiffres clés, formules, étapes, graphiques simples ; option épuré |
| `scripts/build-ecrit.ts` | génère le paquet `ecrit/` (thème autonome, composants, polices, catalogue) que reçoivent les skills |
| `ecrit/` | **généré** : le paquet Écrit, la référence commune des skills d'écriture (thème, composants, polices, catalogue, guide) ; aussi exporté par le paquet npm, `@zinc/ui/ecrit/*` |
| `plugin/` | le **plugin Claude `zinc`** : les skills d'écriture `documents`, `pages`, `doc-site`, `diagrams`, `slides`, et `app-ui` pour les apps, sur demande (`plugin/skills/`) |
| `.claude-plugin/marketplace.json` | fait de ce dépôt une marketplace : claude.ai et Claude Code y installent le plugin |
| `scripts/skills/` | outils communs aux skills (`dstools.py`, coloration Prism, `ecrit.js`), recopiés dans chacun |
| `scripts/build-plugin.ts` | recopie le paquet Écrit et les outils dans chaque skill d'écriture, le guide et les fiches (`docs/`) dans `app-ui` ; refuse toute couleur en dur dans leurs mises en page |
| `docs/` | le guide, l'usage, les fiches de composants et de planches |
| `demo/` | page de démo et test visuel ; `demo/ecrit/` : sources de la démo publique (accueil, spécimen de l'écrit, exemples fictifs par skill) |
| `scripts/build-site.ts` | construit la démo publique dans `.site/` : app Vite, puis chaque page et exemple rendu par le script de son skill (style courant) ; publiée par `.github/workflows/pages.yml` |
| `showcase/` | couverture, planches et aperçus de la vitrine ; `showcase/ecrit/` : planches de l'écrit, rendues avec le vrai paquet |
| `scripts/build-showcase.tsx` | construit la vitrine dans `.showcase/project/` pour `/design-sync` |
| `tests/` | contrastes du moteur pour chaque préréglage, neutre et mode |

## Commandes

| Commande | Effet |
| --- | --- |
| `bun run generer` | régénère tout, dans l'ordre : tokens, styles, paquet Écrit, plugin |
| `bun run styles` | régénère les styles après une modification de `styles/` |
| `bun run apercus` | refait les images de choix (après `build:demo`) |
| `bun run tokens` | régénère les tokens après une modification de `tokens.json` |
| `bun test` | tests du moteur de thème (contrastes, tons de l'écrit, coloration du code) |
| `bun run ecrit` | régénère le paquet `ecrit/` après une modification des tokens, des composants ou de l'écrit |
| `bun run demo` | démo en local |
| `bun run site` | démo publique dans `.site/` (Python 3 et Chrome requis ; `CHROME_PATH` sinon) — données fictives seulement |
| `bun run shots [filtre]` | captures de la démo dans chaque style, avec contrôle des contrastes (après `build:demo`) dans `.showcase/shots/` |
| `bun run shots:ecrit [filtre]` | captures de l'écrit : chaque style, chaque support, en clair et en sombre, avec contrôle des contrastes |
| `bun run plugin` | recopie le paquet Écrit, les outils communs et les docs des apps dans les skills du plugin |
| `bun run build` | tokens, styles, paquet Écrit et plugin à jour, typecheck, tests, build de la démo, vitrine |

## Le plugin des skills

Les skills d'écriture `documents`, `pages`, `doc-site`, `diagrams` et `slides`, et le skill `app-ui`, vivent dans `plugin/skills/` : style et skills changent dans le même commit. Ce dépôt est aussi la marketplace du plugin.

**Une seule référence pour les skills d'écriture : le paquet `ecrit/`**, versionné ici. `bun run plugin` en pose une copie identique dans chacun : le style dans `assets/design/`, le catalogue des classes dans `references/catalogue.md`, le guide de l'écrit dans `references/ecrit.md`. Une copie par skill plutôt qu'un dossier partagé : sur claude.ai, rien ne garantit qu'un skill puisse lire les fichiers d'un autre. `bun run build` échoue si une copie diffère de la source.

`app-ui` ne sert que sur demande : quand on parle de Zinc pour une app (« utilise Zinc », « passe l'app sur Zinc », ou `/zinc:app-ui`). Il branche `@zinc/ui` sur l'app, puis écrit dans le `CLAUDE.md` de l'app qu'elle utilise Zinc : les sessions suivantes le savent sans lui. Ses références sont des copies de `docs/` (guide, utilisation, fiches, planches), refaites par `bun run plugin`.

Installer (une fois) :

- **claude.ai** : Customize › Plugins › Add marketplace › `ALXS-GitHub/Zinc` (donner accès au dépôt à la Claude GitHub App), activer **Sync automatically**, installer `zinc`. Claude Code reçoit ensuite le plugin tout seul au démarrage (`zinc@synced`).
- **Claude Code sans claude.ai** : `/plugin install zinc --marketplace ALXS-GitHub/Zinc`.

Modifier un skill ou le style :

1. Changer le dépôt (`plugin/skills/<skill>/`, ou le style : `tokens.json`, `src/`, `scripts/skills/`, `docs/`).
2. `bun run ecrit && bun run plugin` si le style ou `docs/` a changé ; relancer les rendus des exemples concernés et relire.
3. Tester avant de publier : `claude --plugin-dir ./plugin` charge le plugin depuis ce dossier, le temps d'une session.
4. Monter `version` dans `plugin/.claude-plugin/plugin.json`, `bun run build`, commiter, pousser : claude.ai se met à jour, Claude Code à la session suivante.

Ne jamais modifier les copies (`plugin/skills/*/assets/design/`, `scripts/dstools.py`, `references/catalogue.md`, `references/ecrit.md`, `plugin/skills/app-ui/references/`) : `bun run plugin` les réécrit, `bun run build` signale une copie périmée.

## Synchroniser la vitrine

La vitrine est l'artefact Design System « Zinc » (https://claude.ai/artifact/E2cuWCdAhky9uczetJqcsi), en lecture seule (`"editing": "code"` dans son index).

1. Modifier le dépôt, commiter.
2. `bun run build` (construit aussi `.showcase/project/`).
3. Dans Claude Code : `/design-sync` vers cet artefact (même lien, jamais un nouveau). Sans la commande, la même opération se fait avec l'outil d'artefacts : relire `project/design-system.json`, le republier avec ses clés, `editing: "code"` et un `lastChange` à jour, et publier tout `.showcase/project/` (racine `.showcase`).
4. Vérifier que les empreintes publiées correspondent à `.showcase/project/`.
