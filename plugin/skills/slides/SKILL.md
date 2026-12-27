---
name: "slides"
description: "Crée des présentations 16:9 (slides, deck, support de présentation) en HTML autonome et PDF, dans le style Zinc de l'utilisateur (Zinc · Écrit : panneau blanc sur fond gris-bleu, Hanken Grotesk, étiquette jaune, rien sous 24 px) : couverture, sommaire, intercalaires sombres, notions, code, schémas, graphiques, tableaux, chiffres clés, citations, notes de l'orateur, mode présentation. À utiliser quand l'utilisateur demande une présentation, des slides, un deck, un support pour une réunion, un cours ou une conférence, ou nomme ce skill. Pas pour un fichier PowerPoint demandé explicitement (.pptx : skill pptx), ni quand il demande un artefact claude.ai (le type Slides lit le design système Zinc). Pas pour un document à lire (documents) ni une page explicative (pages)."
---

# Présentations

Une présentation est **un fichier HTML autonome** de slides 16:9 (1920 × 1080), dans le style **Zinc · Écrit** :
chaque slide est un panneau blanc posé sur le fond gris-bleu de Zinc, en Hanken Grotesk, avec l'étiquette jaune
de la partie, un titre à 68 px et rien sous 24 px. On l'écrit à partir de `templates/deck.html` ;
`scripts/render.py` injecte le style commun (`assets/design/`, copié depuis le dépôt Zinc, dont ce skill fait
partie), la mise en page et le moteur (`assets/slides.css`, `assets/slides.js`), contrôle le tout, puis exporte le
PDF (une slide par page) et les captures. Le fichier s'ouvre dans un navigateur : touche **P** pour présenter.

> **Le style commun.** `references/ecrit.md` est le guide de Zinc · Écrit, le même dans les skills d'écriture
> (`documents`, `pages`, `doc-site`, `diagrams`, `slides`) : thèmes et options, accent, règles des composants,
> graphiques, principes, et la section **Présentations**. Le lire avant d'écrire un deck ; les classes exactes des
> composants sont dans `references/catalogue.md`, celles des slides dans `references/reference.md`.

## 1. Slides, document ou page ?

| | **documents** | **pages** | **slides** (ce skill) |
|---|---|---|---|
| On le… | **lit** seul, du début à la fin | **parcourt et manipule** à l'écran | **projette** pendant qu'on parle |
| C'est | un texte rédigé, A4 | une page sur mesure | une suite de slides, une idée chacune |

- **« Un PowerPoint », « un .pptx »** → skill `pptx`. **« Un artefact »**, un lien claude.ai → l'outil Artifact et
  son type Slides (il lit le design système Zinc). Ce skill produit un **fichier** HTML et PDF.
- Un support **à lire sans l'orateur** (envoyé par mail, lu seul) → plutôt `documents` ; le dire en une phrase.
- Doute → demander : « des slides à projeter, ou un document à lire ? »

## 2. L'exemple

`examples/kit-demarrage.html` montre les treize mises en page : couverture, sommaire, intercalaire sombre, notion
avec « À retenir », texte et code, grand énoncé, schéma S1J, graphique, tableau, comparaison, chiffres clés,
citation, fin. **Regarde `examples/kit-demarrage.png` (vue d'ensemble), puis lis le HTML** et copie la construction
de la slide la plus proche.

## 3. Méthode

1. **Le message et le public.** En une phrase : ce que l'auditoire saura ou décidera à la fin. Elle devient le
   chapeau de la couverture.
2. **Le plan.** Des parties (deux à neuf), chacune ouverte par un intercalaire sombre ; dans chaque partie, **une
   notion par slide**. Un sommaire après la couverture dès trois parties. Une fin qui ouvre la suite.
3. **Chaque slide, sa forme** (`references/reference.md`) : une notion → titre, idée, deux à quatre points, un « À
   retenir » ; du code → texte et code ; une architecture → schéma (skill `diagrams`, `--pour <deck>`, large) ; des chiffres
   → chiffres clés ou graphique ; un choix → comparaison ; une conviction → grand énoncé ou citation. Ce que
   l'orateur dit en plus va dans les **notes** (`.sl-notes`), pas sur la slide.
4. **Copie `templates/deck.html`** et écris. Le titre court du deck va dans `data-title` (il est repris dans le pied).
5. **Finalise et contrôle** :
   ```
   python <dossier-du-skill>/scripts/render.py <deck.html> --png
   ```
   Corrige chaque point listé jusqu'à `Contrôle : OK` (débordement, texte sous 24 px, slide sans titre…).
6. **Relis** la vue d'ensemble (`deck.png`), puis les slides chargées en taille réelle (`--slide 4,7`) (§5).
7. **PDF** : `--pdf` (une slide par page de 1920 × 1080, intercalaires sombres compris). Toujours le produire : c'est
   la version qu'on envoie.
8. **Livre** (§6).

## 4. Le style

Le style est **Zinc · Écrit** à l'échelle d'une salle : on ne le redéfinit pas, on l'agrandit.

- **Une idée par slide.** Un titre qui dit l'idée (pas « Contexte »), une phrase qui la développe, et ce qu'il faut
  pour la montrer. Plus de quatre points : c'est deux slides.
- **Rien sous 24 px**, pour être lu du fond de la salle. Les composants de l'écrit (encadrés, code, tableaux,
  badges, graphiques, schéma en cartes) entrent dans un bloc `.sl-zn`, agrandis ×2.
- **Pas de cartes pour présenter une liste**, pas de gros chiffres dans des cases, pas de blocs colorés pleins :
  des points numérotés, des chiffres en ligne sous un filet, des encadrés teintés.
- **De la couleur qui a un sens** : l'accent pour les repères (étiquette, numéros, trait de la couverture, fin du
  grand énoncé), les tons d'état pour les encadrés (à retenir = l'accent, à faire vert, à éviter rouge).
- **Les intercalaires sont sombres** (`data-theme="dark"`) : la rupture se voit. Le reste du deck est clair
  par défaut, et passe en **sombre** par la bascule, la touche M ou `data-mode="dark"`. Le PDF est toujours clair.
- **Sur mesure, mais dans le thème** : `deck-custom` n'utilise que des tokens de Zinc (`var(--surface)`,
  `var(--accent-tint)`…). Une couleur écrite en dur est refusée par le contrôle.
- **Options**, sur `<html>` : `data-accent="bleu"` (autre accent : `teal`, `bleu`, `violet`, `vert`, `rose`,
  `graphite`), `data-tone="epure"` (touches d'accent au gris). Un autre **style** (`data-style="net"`, `"tempere"`, `"silent"`, `"autocollant"`, `"trame"`, `"atelier"`, `"gazette"`, `"croquis"`), sur demande : si l'utilisateur veut quelque chose de
  plus marqué sans le nommer, montre-lui `references/styles-ecrit.jpg` et laisse-le choisir (`references/styles.md`).
  Surligneur (`data-style="surligneur" data-neutral="chaud"`) seulement s'il le demande.
- Tout en français, typographie française (espaces fines avant `: ; ! ?`, guillemets « »).

## 5. Relire

- [ ] La vue d'ensemble se lit comme un plan : couverture, sommaire, intercalaires, une idée par slide, une fin.
- [ ] Chaque titre dit l'idée de sa slide ; aucune slide n'est un mur de texte.
- [ ] Rien ne touche le pied, rien ne déborde (le contrôle le dit ; l'œil confirme sur `--slide`).
- [ ] Les schémas et graphiques se lisent de loin : légende, texte assez grand, pas de détail inutile.
- [ ] Le PDF a une page par slide, intercalaires sombres compris.

## 6. Livrer

- Le fichier `.html` (autonome : polices et images embarquées) et le `.pdf`, avec `deck.png` si utile.
- En une ligne : le nombre de slides, le plan en parties, et comment présenter (ouvrir le HTML, touche P).

## Entretien du skill

À lire seulement pour modifier le skill.

- **Le style** (tokens, composants communs et leur catalogue, polices, coloration, comportements communs, outils
  Python) ne se modifie **que dans le dépôt Zinc**, puis `bun run plugin` le redistribue : `assets/design/`,
  `scripts/dstools.py`, `references/catalogue.md` et `references/ecrit.md` sont des copies générées, à ne jamais
  modifier.
- **La mise en page et le moteur des slides** : `assets/slides.css` (uniquement des tokens `var(--…)` : `bun run
  plugin` refuse toute couleur en dur) et `assets/slides.js`. Une mise en page nouvelle s'y ajoute, se documente dans
  `references/reference.md` et s'utilise dans l'exemple ; un composant utile aussi aux documents va dans le dépôt Zinc.
- Après une modification : `python scripts/render.py examples/kit-demarrage.html --png --pdf`, relire, puis monter la
  version du plugin (`plugin/.claude-plugin/plugin.json`), `bun run build` (la vitrine reprend l'exemple), commiter
  et pousser le dépôt Zinc.
