# Zinc

Le design système des interfaces d'app, et son **annexe écrite** pour les documents, pages, petites docs et schémas (pas les présentations). Ce dépôt en est la **source de vérité** : tokens, moteur de thème, variantes de style, composants React, styles de l'écrit et guides. La vitrine (artefact Design System sur claude.ai) est générée depuis ce dépôt par `/design-sync` et ne se modifie pas à la main.

- **Guide** : [docs/guide.md](docs/guide.md) (principes, couleur, typographie, coquille, variantes, identité d'une app).
- **Utiliser Zinc dans une app** : [docs/utilisation.md](docs/utilisation.md) (installation, styles, thème, couche shadcn, profil d'app).
- **Composants** : [docs/composants/](docs/composants/).
- **Écrit** (documents, pages, doc-site, schémas) : [docs/ecrit/guide.md](docs/ecrit/guide.md) et le [catalogue des classes](docs/ecrit/catalogue.md).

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
| `scripts/build-tokens.ts` | génère `src/styles/tokens.css` et `src/tokens/tokens.gen.ts` |
| `src/theme/` | moteur de thème : trois graines → tokens `color`, application sur `:root`, persistance |
| `src/styles/` | polices, base, composants `zn-`, variantes Net et Tempéré |
| `src/tailwind/shadcn.css` | couche qui branche Zinc sur shadcn/ui et Tailwind v4 |
| `src/components/` | composants React (Radix pour le comportement, tokens pour le style) |
| `src/ecrit/ecrit.css` | annexe écrite : titres numérotés, listes, citation, notes, légendes, tableaux, chiffres clés, formules, étapes, graphiques simples ; options épuré et Surligneur |
| `scripts/build-ecrit.ts` | génère le paquet `ecrit/` (thème autonome, composants, polices, catalogue) que reçoivent les skills |
| `ecrit/` | **généré** : le paquet Écrit, copié tel quel dans `~/.claude/skills/_design/zinc/` |
| `docs/` | le guide, l'usage, les fiches de composants et de planches |
| `demo/` | page de démo et test visuel |
| `showcase/` | couverture, planches et aperçus de la vitrine ; `showcase/ecrit/` : planches de l'écrit, rendues avec le vrai paquet |
| `scripts/build-showcase.tsx` | construit la vitrine dans `.showcase/project/` pour `/design-sync` |
| `tests/` | contrastes du moteur pour chaque préréglage, neutre et mode |

## Commandes

| Commande | Effet |
| --- | --- |
| `bun run tokens` | régénère les tokens après une modification de `tokens.json` |
| `bun test` | tests du moteur de thème (contrastes, tons de l'écrit, coloration du code) |
| `bun run ecrit` | régénère le paquet `ecrit/` après une modification des tokens, des composants ou de l'écrit |
| `bun run demo` | démo en local |
| `bun run shots` | captures de la démo (après `build:demo`) dans `.showcase/shots/` |
| `bun run build` | tokens et paquet Écrit à jour, typecheck, tests, build de la démo, vitrine |

## Synchroniser les skills d'écriture

Les skills `documents`, `pages`, `doc-site` et `diagrams` (dans `~/.claude/skills`) reçoivent le paquet `ecrit/` par leur source commune `_design/` :

1. Modifier le dépôt, `bun run ecrit`, commiter.
2. `python ~/.claude/skills/_design/scripts/build.py` : copie `ecrit/` dans `_design/zinc/`, vérifie, redistribue aux quatre skills.
3. `build.py --check` signale un `_design` en retard sur le dépôt.

## Synchroniser la vitrine

La vitrine est l'artefact Design System « Zinc » (https://claude.ai/artifact/E2cuWCdAhky9uczetJqcsi), en lecture seule (`"editing": "code"` dans son index).

1. Modifier le dépôt, commiter.
2. `bun run build` (construit aussi `.showcase/project/`).
3. Dans Claude Code : `/design-sync` vers cet artefact (même lien, jamais un nouveau). Sans la commande, la même opération se fait avec l'outil d'artefacts : relire `project/design-system.json`, le republier avec ses clés, `editing: "code"` et un `lastChange` à jour, et publier tout `.showcase/project/` (racine `.showcase`).
4. Vérifier que les empreintes publiées correspondent à `.showcase/project/`.
