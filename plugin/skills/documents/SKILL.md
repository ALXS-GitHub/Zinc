---
name: "documents"
description: "Rédige de vrais documents, façon Word, en HTML autonome et PDF, dans le style Zinc (Hanken Grotesk, accent jaune) : dossier d'architecture, rapport, note de cadrage ou proposition, compte rendu, et aussi lettre, fiche mémo, email. Page de garde, sommaire, sections numérotées en étiquettes, figures et tableaux légendés, renvois, notes, annexes ; des feuilles A4 à l'écran, en-tête et pied de page à l'impression. Le texte rédigé en paragraphes est la base, les tableaux et figures l'accompagnent. Aucune limite de longueur. À utiliser quand l'utilisateur demande un document, un dossier, un rapport, une note, un compte rendu, une spécification, une lettre, une fiche mémo, un email à rédiger, ou un PDF propre. Pour une documentation de plusieurs pages, doc-site. En cas de doute, demander avant de commencer."
---

# Documents rédigés

Un document est **un texte rédigé**, présenté comme un document Word soigné, dans le style **Zinc · Écrit** : des
feuilles A4 à l'écran (page de garde, sommaire, corps), découpées en pages à l'impression avec en-tête et pied de
page, des sections numérotées en étiquettes, des figures et tableaux légendés. On l'écrit à partir d'un modèle de
`templates/` ; `scripts/render.py` injecte le style Zinc (`assets/design/`, copié depuis le dépôt Zinc,
dont ce skill fait partie), la mise en page `assets/document.css` et le moteur (numérotation, sommaire, renvois, notes),
puis contrôle le tout — y compris la part de texte rédigé.

> **Le style commun.** `references/ecrit.md` est le guide de Zinc · Écrit, le même dans les skills d'écriture
> (`documents`, `pages`, `doc-site`, `diagrams`, `slides`) : thèmes et options, accent, mode sombre, écran étroit, règles des
> composants, graphiques, principes. Le lire avant de choisir un thème ou une option, ou de créer un composant qui manque ; les classes exactes sont dans `references/catalogue.md`.

## 1. Documents, pages ou doc-site ?

| | **documents** (ce skill) | **pages** (sur demande) | **doc-site** |
|---|---|---|---|
| On le… | **lit** du début à la fin, ou l'**envoie** | **parcourt** à l'écran | **consulte** par morceaux |
| C'est | un texte rédigé, façon Word | une page visuelle, composants d'abord | une documentation de plusieurs pages |
| Exemples | dossier d'architecture, rapport, note, compte rendu, lettre, fiche mémo, email | comparatif, explication visuelle, bilan express | doc d'une app, d'un outil |

Ce skill quand l'utilisateur demande **un document**, **un dossier**, **un rapport**, **une note**, **un compte
rendu**, **une spécification**, **une lettre**, **une fiche mémo**, **un email à rédiger** ou **un PDF**. La
longueur ne change rien : un document de quarante pages reste un document. « Une documentation », « un wiki » vont
à `doc-site`. Le skill `pages` ne s'utilise que si l'utilisateur le demande explicitement. **En cas de doute,
demander dans le chat avant de commencer.**

## 2. Les modèles

| Modèle | Pour | Exemple |
|---|---|---|
| `dossier-architecture` | décrire un système : contexte, vue d'ensemble, composants, données, sécurité, déploiement, choix, limites | `examples/dossier-architecture-zorg` |
| `rapport` | un état des lieux argumenté : synthèse, méthode, constat, mesures, points ouverts, recommandations | `examples/rapport-securite-zorg` |
| `note` | note de cadrage, proposition, décision : besoin, pistes, proposition, suite | `examples/note-documents-claude` |
| `compte-rendu` | réunion ou atelier : contexte, sujets abordés, décisions, actions | — |
| `lettre` | lettre formelle (réclamation, demande, résiliation), enveloppe à fenêtre, une page | — |
| `fiche-memo` | une page dense en deux colonnes : commandes, raccourcis, procédure | — |
| `email` | un message à quelqu'un, le plus souvent une demande (aperçu à copier dans la messagerie) | — |

**Lis l'exemple le plus proche avant d'écrire** — son texte surtout, pas seulement sa structure : c'est le ton et
la densité attendus. Lettre, fiche mémo et email n'ont ni page de garde, ni sommaire, ni sections numérotées : le
modèle dit ce qu'on y met.

## 3. Méthode

1. **Le plan d'abord.** Liste les sections et sous-sections, et pour chacune la ou les idées qu'elle doit
   transmettre. Adapte le plan du modèle au sujet : fusionne, ajoute, renomme ; ne laisse aucune section vide.
2. **Rassemble les faits** (code, historique, données, échanges) avant de rédiger. Un document affirme des choses
   exactes ; ce qui est incertain est dit comme tel.
3. **Copie `templates/<modèle>.html`** dans le dossier de sortie (`dossier-architecture-zorg.html`) et remplis la
   page de garde, l'en-tête courant (`.doc-run`) et le pied (`.doc-end`) : ils donnent l'en-tête et le pied des
   pages imprimées.
4. **Rédige** section par section (§4), avec la structure de `references/reference.md` et, là où ils servent, les
   composants de `references/catalogue.md` (le catalogue Zinc).
5. **Finalise et contrôle** :
   ```
   python <dossier-du-skill>/scripts/render.py <fichier.html> --png
   ```
   Corrige chaque point listé et relance jusqu'à `Contrôle : OK`. Le contrôle refuse notamment une section avec
   moins de 60 mots de texte rédigé, ou plus de composants que de texte, une classe inconnue, une couleur en dur.
6. **Relis le PNG** (§5), puis `--pdf` si un PDF est demandé, et relis le PDF.
7. **Livre** (§6).

## 4. Rédiger

**Le texte rédigé est la base.** Un document se lit comme un texte : des paragraphes qui expliquent, argumentent
et s'enchaînent. Les tableaux, figures et encadrés sont des exceptions, justifiées chacune par quelque chose que
la prose ne peut pas dire aussi bien.

- **Des paragraphes**, de trois à six phrases, qui développent une idée chacun. Pas de style télégraphique, pas de
  liste à puces pour ce qui est un raisonnement. Une liste n'est légitime que pour une vraie énumération
  d'éléments parallèles.
- **Des transitions** : chaque section dit pourquoi elle vient là ; chaque paragraphe s'appuie sur le précédent.
- **Expliquer le pourquoi**, pas seulement le quoi : une décision s'accompagne de ses raisons et des options
  écartées ; un constat, de ce qu'il implique.
- **Un tableau** (`zn-table`) pour des faits comparables (modules, entités, mesures, actions avec responsable) —
  toujours légendé, annoncé avant et commenté après. Pour des comptes ou des montants : `zn-table zn-table-rules`.
- **Une figure** pour une structure ou un flux à plus de quatre éléments (skill `diagrams`, `render.py --pour <document>` : le schéma
  prend le style du document, en clair et en sombre) —
  légendée, annoncée, commentée.
- **Un encadré** (`zn-callout`) au plus par section, pour une conclusion, un avertissement, une décision. La note
  est à l'accent ; conseil vert, attention orange, important rouge. Jamais pour du contenu ordinaire.
- **Badges** (`zn-badge`) pour un état dans un tableau (« fait », « en cours ») ; **pas de chips** (pilules à
  point, réservées aux interfaces) dans un document.
- **Pas de composants « de page »** (étapes dépliables, onglets, schéma en cartes, chiffres clés à répétition)
  dans le corps : leur contenu s'écrit en phrases ou en tableau. Une ligne de chiffres clés (`zn-figures`) reste
  possible dans une synthèse.
- **Métadonnées en ligne, jamais en cases** : « Alexis Munch · 30 novembre 2026 · version 1.2 » (`zn-meta`), et
  la diffusion et le statut en pied de page de garde.
- **Des éléments sur mesure, s'ils servent le propos** — ou si l'utilisateur en demande : une matrice de
  décision, une frise, un schéma SVG dessiné pour le document… Ils s'écrivent dans `<style id="doc-custom">` avec
  les tokens de Zinc seulement (catalogue, « Créer un composant ») et restent **dans le cadre d'un document** :
  statiques, sobres, lisibles à l'écran comme dans le PDF. Annoncés et commentés comme une figure.
- **Des renvois** (`<a class="ref">`) plutôt que « ci-dessus », et **des notes** (`<span class="fn">`) pour les
  sources et précisions.
- **Le registre** d'un document professionnel : précis, nuancé, sans emphase. Le « nous » ou l'impersonnel ;
  le « je » seulement dans une note personnelle, une lettre ou un email. Tout en français, avec la typographie
  française (espaces insécables avant `: ; ! ?` et dans « »).

**Le style.** Par défaut, Zinc tel quel (étiquettes d'accent, en-têtes de tableau teintés). Options sur `<html>`,
seulement si l'utilisateur les demande :

| Option | Effet |
|---|---|
| `data-tone="epure"` | les touches d'accent passent au gris (sauf l'étiquette de section) |
| `data-numbering="simple"` | numéros de titre sans étiquette : « 4. Sauvegarde » |
| `data-accent="bleu"` (`teal`, `violet`, `vert`, `rose`, `graphite`) | un autre accent ; tout ce qui est jaune le suit |
| `data-style="net"`, `"tempere"`, `"silent"`, `"autocollant"`, `"trame"`, `"atelier"`, `"gazette"`, `"croquis"` | un autre style, sur demande (`references/styles.md`, images dans `references/styles-ecrit.jpg`) ; jamais pour un document formel |
| `data-style="surligneur" data-neutral="chaud"` | style annexe Surligneur (Figtree, titres surlignés) : **seulement sur demande explicite** |

Un document **s'ouvre en clair** et se lit aussi en **sombre** : bascule Clair / Sombre à l'écran, posée par le moteur
(`data-mode="dark"` sur `<html>` pour l'ouvrir en sombre). L'impression et le PDF sont toujours clairs.

## 5. Relire le PNG (et le PDF)

- [ ] Il ressemble à un document Word bien mis en page, pas à une page web : du texte, des tableaux et figures
      légendés, peu d'encadrés.
- [ ] La page de garde est sobre (marque, type, titre, chapeau, petit filet d'accent, une ligne auteur · date ·
      version) ; le sommaire, la numérotation et les renvois sont cohérents ; aucune figure ou tableau sans légende.
- [ ] Chaque section se lit comme un texte suivi ; aucune n'est une succession de blocs.
- [ ] Les figures sont lisibles dans la largeur de la feuille ; rien ne déborde.
- [ ] PDF : en-tête (titre courant, type) et pied (version · date, « 3 / 11 ») sur chaque page sauf la garde ; la
      garde seule, le sommaire seul ; aucun tableau ni encadré coupé en deux, aucun titre seul en bas de page.

## 6. Livrer

- **Fichier** : dans le dossier de travail, ou dans le projet si l'utilisateur veut le garder. Il s'ouvre hors
  ligne et se partage tel quel ; `--pdf` produit la version imprimable (une lettre ou une fiche mémo se livre
  surtout en PDF ; un email, en texte à copier).
- **Poste local** : ouvre le HTML (ou le PDF) (Windows : `Invoke-Item` ; macOS : `open` ; Linux : `xdg-open`) et
  donne le chemin complet. Ne pas livrer le PNG de relecture.
- **claude.ai** : lance `render.py` normalement (le bac à sable a un navigateur) et présente le HTML et le PDF.
  Sans exécution de code, préviens que la mise en forme n'a pas pu être vérifiée.
- **Dans la réponse** : ce que le document établit, en deux ou trois phrases, et son plan.

## 7. Mettre à jour un document existant

`render.py doc.html` remet un document au niveau du style et du moteur actuels sans toucher à son contenu (motifs
acceptés : `"dossier/*.html"`). Pour une nouvelle version du contenu, incrémenter la version (page de garde et
pied) et ajouter une ligne à l'historique, sous le sommaire.

Un document produit avant le 6 décembre 2026 (thème « classique », `<html data-theme="classique">`, classes
`data`, `callout k-…`, `doc-meta`) ne se met pas à niveau tel quel : le refaire sur un modèle actuel, contenu
conservé.

## Entretien du skill

À lire seulement pour modifier le skill.

- **Le style** (tokens, composants, catalogue, polices, coloration) vient du **dépôt Zinc** (annexe « Écrit ») :
  `assets/design/`, `scripts/dstools.py`, `references/catalogue.md` et `references/ecrit.md` sont des copies posées par
  `bun run plugin` dans le dépôt Zinc (plugin `zinc`). Ne jamais les modifier : le style se change dans le dépôt.
- **La mise en page et le moteur** propres aux documents : `assets/document.css` (tokens `var(--…)` seulement :
  `bun run plugin` refuse toute couleur en dur) et `assets/document.js`. Un composant utile à d'autres supports va dans
  le dépôt Zinc, pas ici.
- Après toute modification : `python scripts/render.py "examples/*.html" --png`, relire les PNG,
  `render.py examples/dossier-architecture-zorg.html --pdf` et relire le PDF, puis monter la version
  du plugin (`plugin/.claude-plugin/plugin.json`), commiter et pousser le dépôt Zinc : claude.ai et Claude Code suivent.
