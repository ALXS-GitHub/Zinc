# Écrire un style

Un dossier par style. Rien d'autre à toucher dans le dépôt : tout le reste est généré (`bun run generer`).

```
styles/<id>/
  style.json   ce qu'il est, à quoi il sert, les tokens de forme qu'il redéfinit
  app.css      ses règles sur les composants zn-*        (s'il sert aux apps)
  ecrit.css    ses règles sur l'écrit                    (s'il sert à l'écrit)
  schema.css   ses règles sur les schémas                (toujours : un schéma se fait dans tous les styles)
  fiche.md     ses idées, ses limites : repris dans le catalogue
```

## Le contrat

- **Un style change** : contours, coins, relief, police, densité, disposition de la coquille.
- **Un style ne change jamais** : les composants et leur comportement, les noms de tokens, les rôles de couleur (l'accent signale l'action et ce qui est choisi ; le rouge, une erreur), le contraste du texte (4,5:1), le focus visible.
- **Aucune couleur en dur.** Seulement `var(--…)`, `color-mix()` et `oklab(from var(--…) …)` : le style suit alors n'importe quel accent et le mode sombre. `bun run styles` refuse le reste. Pour décaler une teinte, passer par `oklab` : `oklch` perd la teinte des gris.
- **Clair et sombre, toujours.** Un style n'est fini que lisible dans les deux modes, pour chacun de ses supports et chacune de ses intensités. `bun run shots` (apps) et `bun run shots:ecrit` (écrit) échouent sous 4,5:1.
- **À l'écrit**, l'effet va aux repères (étiquettes, encadrés, tableaux, couvertures), jamais sous un paragraphe. Pas de barre d'accent sur le côté d'un bloc, pas de grand aplat d'accent, code sur fond clair.
- **Un style doit se reconnaître sans lire son nom.** Des coins plus ronds et une autre police ne suffisent pas : c'est un réglage d'app, pas un style.

- **Tout suit le style** : schémas, graphiques, cartes, jalons, touches, formules, présentation. Un élément qui garde l'allure de Panneau dans un autre style est un oubli.

## Raccourcis du CSS

| Écrire | Pour |
| --- | --- |
| `.zn-btn { … }` | la règle dans ce style (la portée est ajoutée) |
| `:style { --x: …; }` | une variable propre au style, redéclarée dans les zones claires et sombres |
| `:style:root { … }` | seulement quand le style est posé sur `<html>` |
| `@sombre { … }` | le mode sombre, qu'il vienne du thème, d'une zone ou de l'appareil |
| `--dg-*` | dans `schema.css` : trait, coins, zones, et le dessin des liens (`--dg-arrow` ouverte, pleine, effilee ou main ; `--dg-arrow-size` ; `--dg-elbow` ; `--dg-hand`) |
| `@intensite doux { … }` | un cran d'intensité, déclaré dans `style.json` › `intensities` |

La couche shadcn est générée à partir de `app.css` : une règle sur `.zn-btn-primary` vaut aussi pour le bouton shadcn.

## La réserve

`styles/reserve/` garde les pistes dessinées mais pas intégrées : `fiche.md` (repris à la fin du catalogue) et une maquette par style. Un style entre dans Zinc quand un vrai projet le demande, pas parce qu'il est joli : chacun s'entretient ensuite en clair et en sombre, sur tous ses supports.

## Ajouter un style

1. Copier le dossier du style le plus proche, changer `id`, `name`, `order`, `family`, `supports`, `summary`, `for`, `avoid`.
2. `bun run generer`, puis `bun run build:demo && bun run shots <id>` : captures et contrastes.
3. `bun run apercus` : refait les images qui servent à choisir.
4. `bun run generer && bun run build`, relire les captures, commiter.
