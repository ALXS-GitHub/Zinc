<!-- Copie de docs/composants/Styles.md du dépôt Zinc, générée par scripts/build-plugin.ts. NE PAS MODIFIER : changer docs/composants/Styles.md, puis bun run plugin -->

Les styles de Zinc sur les mêmes composants, avec le même thème : seul `data-style` change.

```html
<html data-style="autocollant">                          <!-- toute l'app -->
<html data-style="autocollant" data-intensity="doux">    <!-- la même, plus calme -->
<section data-style="net">                               <!-- une zone seulement -->
```

Sans attribut, c'est Panneau. Le catalogue complet (à quoi sert chaque style, quand l'éviter, ce qu'il change) est dans `docs/styles.md`, généré depuis `styles/`.

**React** : `<StyleSettings />` affiche le choix du style et de l'intensité ; `useZincStyle()` donne `{ choice, setStyle }` ; `initStyle({ defaults })` applique le style enregistré au démarrage et `styleBootScript()` évite le flash. `APP_STYLES` liste les styles prévus pour les apps.

Un style ne change ni les composants, ni leur comportement, ni les rôles de couleur. Les règles d'accessibilité restent : tout texte à 4,5:1 (vérifié sur les captures, `bun run shots`), un focus visible, un état jamais porté par la couleur seule. Une exception assumée : le contour adouci des champs de Silent passe sous 3:1, compensé par un focus marqué.
