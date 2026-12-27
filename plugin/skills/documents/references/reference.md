# Référence : structure d'un document

Ce fichier décrit ce qui est propre aux documents : les feuilles, la page de garde, le sommaire, l'en-tête et le
pied, les sections numérotées, les figures et tableaux numérotés, les renvois, les notes, les annexes, et les
formats lettre, fiche mémo, email. Les **composants** (encadré, code, badge, tableau, citation, chiffres clés…)
sont dans `references/catalogue.md`, le catalogue Zinc · Écrit : dans un document, ils sont l'exception (SKILL.md
§4). Une classe absente des deux références est refusée par `render.py`.

## Squelette d'un document rédigé

```html
<html lang="fr" data-mode="light">               <!-- options : data-tone, data-numbering, data-accent, data-style -->
<head>
  <title>Type — Titre</title>
  … blocs ds-fonts, ds-theme, ds-components, doc-layout : vides, remplis par render.py …
  <style id="doc-custom"></style>                <!-- facultatif : éléments sur mesure -->
</head>
<body>
<article class="document">
  <header class="cover">…</header>               <!-- page de garde : une feuille -->
  <section class="toc-page">                     <!-- sommaire : une feuille -->
    <nav class="toc" data-depth="2"></nav>       <!-- 2 = sections et sous-sections (défaut), 1 = sections -->
    <section class="history">…</section>         <!-- facultatif -->
  </section>
  <div class="doc-main">                         <!-- le corps : une feuille continue -->
    <div class="doc-run"><b>Zorg — Dossier d'exploitation</b><span>Sauvegarde et reprise</span></div>
    <main class="doc-body zn-prose">
      <section> <h2>…</h2> <p>…</p> <h3>…</h3> <p>…</p> </section>
      <section> … </section>
    </main>
    <section class="annexes zn-prose">…</section> <!-- facultatif -->
    <footer class="doc-end"><span>Version 1.2 · 30 novembre 2026</span><span>Zorg · dossier d'exploitation</span></footer>
  </div>
</article>
<script id="doc-engine"></script>                <!-- rempli par render.py -->
</body>
```

**Une `<section>` par `h2`**, directement dans `.doc-body` : le contrôle de rédaction travaille section par
section.

## Page de garde

```html
<header class="cover">
  <div class="cover-top">
    <span class="cover-brand"><i>Z</i>Zorg<span>· Projets personnels</span></span>   <!-- marque : initiale, nom, cadre -->
    <span class="cover-tag">Document de travail</span>
  </div>
  <div class="cover-title">
    <p class="zn-kicker">Dossier d'exploitation · DOC-EXP-04</p>                    <!-- type · référence -->
    <h1>Zorg : exploitation, sauvegarde et reprise</h1>                              <!-- le seul h1 -->
    <p class="zn-lead">Comment l'application tourne au quotidien, et comment repartir après un incident.</p>
    <p class="zn-meta"><b>Alexis Munch</b><span>30 novembre 2026</span><span>version 1.2</span></p>
  </div>
  <div class="cover-foot">
    <span>Usage interne <span class="zn-badge zn-badge-success">Validé</span></span>  <!-- diffusion et statut -->
    <span>18 pages, dont 2 annexes</span>
  </div>
</header>
```

Sobre : pas de tableau de métadonnées, pas d'aplat. Le petit filet d'accent au-dessus de la ligne `zn-meta` est
posé par la mise en page. Statut : `zn-badge-success` (validé, final), `zn-badge-accent` (proposition, en cours),
neutre (brouillon). À l'impression, la garde occupe la première page, sans en-tête ni pied.

## Historique des versions

À partir de la deuxième version, sous le sommaire :

```html
<section class="history">
  <h2>Historique des versions</h2>
  <table class="zn-table">
    <thead><tr><th>Version</th><th>Date</th><th>Modifications</th></tr></thead>
    <tbody><tr><td>1.0</td><td>04/10/2026</td><td>Première version.</td></tr></tbody>
  </table>
</section>
```

## En-tête et pied

- `.doc-run` : à gauche le titre courant (`<b>` : marque — type), à droite le sujet court (`<span>`). À l'écran,
  en tête du corps, filet d'accent dessous ; à l'impression, `render.py` le recopie dans l'en-tête de chaque page.
- `.doc-end` : premier `<span>` = « Version 1.2 · 30 novembre 2026 » (recopié dans le pied de chaque page imprimée,
  à côté de « 3 / 11 ») ; second `<span>` = le document et son type.

## Titres et numérotation

- `h2` = section (1, 2, 3…), `h3` = sous-section (1.1). Le moteur pose le numéro dans une étiquette
  (`<span class="zn-num">`) : ne pas écrire les numéros. `h4` = petit titre en capitales, non numéroté.
- Dans les annexes : `h2` = annexe (A, B…), `h3` = A.1. Le premier `h2` des annexes porte `class="annexes-title"`
  (« Annexes », non numéroté).
- `class="unnumbered"` exclut un titre de la numérotation et du sommaire.
- Option `data-numbering="simple"` sur `<html>` : « 4. Titre » sans étiquette.

## Figures et tableaux

```html
<figure class="zn-figure" id="fig-archi">        <!-- + wide : déborde dans les marges à l'écran (schéma large) -->
  <img src="img/archi.png" alt="Description de ce que montre la figure">
  <figcaption>Légende courte</figcaption>        <!-- devient « Figure 1. Légende courte », dessous -->
</figure>

<table class="zn-table" id="tab-composants">     <!-- + zn-table-rules pour des comptes ou des montants -->
  <caption>Légende courte</caption>              <!-- devient « Tableau 1. Légende courte », au-dessus -->
  <thead><tr><th>…</th><th class="num">…</th></tr></thead>
  <tbody><tr><td>…</td><td class="num">12</td></tr></tbody>
</table>
```

- Toute figure a une légende. Un tableau légendé est numéroté et entre dans la liste « Figures et tableaux » du
  sommaire (`data-lists="false"` sur `nav.toc` pour l'en retirer) ; sans `<caption>`, il n'est pas numéroté.
- Une figure ou un tableau est **annoncé dans le texte** avant d'apparaître, et **commenté** après.
- Schéma : skill `diagrams`, `render.py schema.html --pour document.html` (il prend le style et l'accent du document) ;
  écrire `<img src="schema-figure.png">`, la version sombre suit toute seule ; largeur ≤ 900 px pour rester lisible dans la feuille
  (sinon `.wide`). L'image locale est embarquée par `render.py`.

## Renvois

```html
voir la <a class="ref" href="#fig-archi"></a>    → « voir la figure 1 »
détaillé en <a class="ref" href="#securite"></a> → « détaillé en section 5 » (id sur la <section> ou sur le titre)
le <a class="ref" href="#tab-composants"></a>    → « le tableau 2 »
```

Le lien vide est rempli par le moteur (`figure n`, `tableau n`, `section n.n`, `annexe A`) ; un lien qui a déjà
un texte le garde. Un renvoi vers un élément inexistant est refusé au contrôle.

## Notes de bas de page

```html
… représentait 99,9 % du trafic<span class="fn">Source : commit a37afd5.</span>.
```

Le moteur remplace la note par un appel numéroté (`zn-fnref`) et la place à la fin du corps (`zn-footnotes`).
Pour une source, une précision, une nuance — jamais pour une information indispensable.

## Annexes

```html
<section class="annexes zn-prose">
  <h2 class="annexes-title">Annexes</h2>
  <h2>Glossaire</h2>  <dl class="glossary"><dt>Terme</dt><dd>Définition.</dd></dl>
  <h2>Chronologie</h2> <table class="zn-table">…</table>
</section>
```

À l'impression, les annexes commencent sur une nouvelle page.

## Lettre

```html
<article class="document letter">
  <div class="letter-from"><b>Prénom Nom</b>Adresse<br>CP Ville<div class="letter-contact">mail · téléphone</div></div>
  <div class="letter-to"><b>Destinataire</b><br>Service<br>Adresse<br>CP Ville</div>   <!-- à hauteur de fenêtre -->
  <p class="letter-date">Ville, le 5 décembre 2026</p>
  <dl class="letter-obj"><dt>Objet</dt><dd>…</dd><dt>Réf.</dt><dd class="ref">…</dd></dl>
  <div class="letter-body"><p>Madame, Monsieur,</p><p>…</p></div>
  <div class="letter-sig"><b>Prénom Nom</b></div>                                     <!-- sous un petit trait d'accent -->
  <div class="letter-pj"><b>PJ</b><span>…</span></div>
</article>
```

## Fiche mémo

```html
<article class="document memo">
  <header class="memo-top"><div><p class="zn-kicker">Fiche mémo</p><h1>Zorg CLI</h1></div><div class="memo-version">Version 1.2<br>décembre 2026</div></header>
  <div class="memo-cols">
    <section>
      <h3><span class="zn-num">1</span>Se connecter</h3>
      <div class="memo-row"><code>zorg login</code><span>ouvre le navigateur, session de 30 jours</span></div>
      <div class="zn-callout zn-callout-tip"><span class="zn-callout-title">Conseil</span><p>…</p></div>
    </section>
  </div>
  <footer class="memo-foot"><span>Toutes les commandes : <b>zorg help</b></span><span>Prénom Nom</span></footer>
</article>
```

Une page : deux colonnes, sections numérotées à la main (`zn-num`), une ligne par commande.

## Lettre, fiche mémo, email et styles

Les trois formats suivent `data-style`, comme le reste. Une lettre formelle (administration, client, banque) reste en
Panneau sauf demande. Pour un email, le style habille l'aperçu : le corps garde la police du lecteur, et ce qui se colle
dans la messagerie est du texte.

## Email

```html
<article class="document email">
  <div class="email-head"><p class="email-subject">Demande d'accès…</p><div><b>Prénom Nom</b> &lt;mail&gt;<br>À : Claire</div></div>
  <div class="email-body"><p>Bonjour Claire,</p><p>… <b>la demande</b>.</p><ul><li>…</li></ul><p>Merci d'avance,<br>Alexis</p>
    <div class="email-sig"><b>Prénom Nom</b>Rôle · téléphone</div></div>
</article>
```

Police du lecteur (Segoe UI, Arial), aucune couleur hors du petit trait de la signature et des puces.

## Éléments sur mesure

```html
<style id="doc-custom">                          <!-- dans le <head>, après doc-layout -->
  .matrice { display: grid; grid-template-columns: 160px repeat(3, 1fr); border: 1px solid var(--border); border-radius: var(--radius-md); }
  .matrice > div { padding: 8px 10px; border-top: 1px solid var(--border); }
</style>
```

Bienvenus quand ils servent le propos ou que l'utilisateur les demande, dans le cadre d'un document :

- **statiques** : `render.py` refuse `@keyframes`, `animation`, `transition` dans `doc-custom`, et tout
  `<script>` autre que le moteur ;
- **imprimables** : vérifier le rendu PDF (`--pdf`) ;
- **aux tokens de Zinc** (catalogue, « Créer un composant ») : une couleur écrite en dur est refusée ;
- **présentés comme une figure** : annoncés, commentés, légendés s'ils sont dans une `figure.zn-figure`.

Les classes définies dans `doc-custom` sont reconnues par le contrôle.

## Impression

`render.py --pdf` : A4 ; en-tête (carré d'accent et titre courant à gauche, sujet à droite, filet d'accent) et
pied (version · date à gauche, « page / total » à droite) sur chaque page sauf la garde ; garde seule, sommaire
seul ; annexes sur une nouvelle page ; aucun tableau, encadré, code ou figure coupé en deux ; titres jamais en bas
de page ; toujours en clair. Lettre, fiche mémo et email s'impriment sans en-tête ni pied. `.no-print` masque un
élément à l'impression.
