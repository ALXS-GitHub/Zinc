<!-- Copie de docs/composants/Variantes.md du dépôt Zinc, générée par scripts/build-plugin.ts. NE PAS MODIFIER : changer docs/composants/Variantes.md, puis bun run plugin -->

Les trois variantes de style, utilisables dans une app à côté du style par défaut Panneau.

Une app (ou une seule zone d'une app) change de variante avec un attribut, sans toucher aux composants ni au thème de couleur :

```html
<html data-variant="net">      <!-- toute l'app -->
<section data-variant="tempere"> <!-- une zone seulement -->
<div data-variant="silent">       <!-- idem -->
```

| | Panneau (défaut) | Net | Tempéré | Silent |
| --- | --- | --- | --- | --- |
| Coquille | nav sur `bg`, contenu dans un panneau surélevé | nav sur `surface` avec filet, contenu sur `bg` | idem Net | idem Panneau, panneau sans contour (filet d'ombre 0,5 px) |
| Coins ctrl / carte / grand conteneur | 6 / 8 / 12 | 6 / 8 / 10 | 8 / 12 / 14 | 6 / 8 / 10 |
| Nav active | petite carte `surface` | fond `accent-soft` | fond `accent-soft` | aplat gris, sans contour |
| Tabs | segmentés | rectangles collés | segmentés | texte, actif en aplat |
| Cartes | `surface-subtle`, sans ombre | `surface`, sans ombre | `surface`, `shadow-sm` | aplat très léger, sans contour |
| Contrôles | 32 px, contours | 32 px, contours | 32 px, contours | 28 px, recherche et secondaire en aplats, champs adoucis |
| Police | Hanken Grotesk | Hanken Grotesk | Plus Jakarta Sans, titres en Outfit | Hanken Grotesk 13 px, titres de groupe en casse normale |

Une variante ne change que la couche Style. Les règles de couleur, de contenu et d'accessibilité du guide s'appliquent à l'identique, à une exception assumée : le contour adouci des champs de Silent passe sous 3:1, compensé par un focus marqué (voir le guide). Dans le dépôt, les tokens redéfinis par une variante (`radius-*`, polices, hauteurs de contrôle, tailles de texte) sont dans `tokens.json` › `variants` (générés dans `tokens.css`) ; les règles de coquille, nav, tabs et cartes dans `src/styles/variants.css`. Tempéré passe aussi `radius-xs` à 6 px. Silent redéfinit en plus `control-*`, `sidebar-width`, `icon-md` et les tailles de texte `type-display` / `type-body` / `type-eyebrow` ; ses aplats sont tirés de `text` par `color-mix`, ils suivent donc tout thème, clair ou sombre.
