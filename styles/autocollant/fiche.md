Le *sticker UI* des interfaces de jeu, tiré de la recette d'un curseur : une forme encre, un liseré blanc de 3 px, une tranche d'accent décalée de 7 px, un second liseré, une ombre douce.

- **App, en clair** : une planche gris soutenu, sans panneau (le liseré blanc a besoin d'un fond plus foncé que lui). Item de nav actif et bouton principal en encre avec la tranche d'accent ; cartes découpées qui se soulèvent au survol ; statuts en autocollants pleins, chacun avec son symbole.
- **App, en sombre** : l'interface de jeu de nuit. Fond à points, panneau cerné de blanc, et l'accent réservé à ce qui est choisi : aplat, vide, puis liseré.
- **Intensité `doux`** : le panneau blanc revient, contrôles de 34 px, statuts en texte. L'effet reste sur la nav, les boutons, les onglets et le survol.
- **Écrit** : le texte reste posé sur du blanc ; l'effet va aux repères (étiquettes de section, encadrés, tableaux, intercalaires).
- **Schéma** : blocs découpés et posés, titres de zone en étiquettes encre.

La tranche suit l'accent du thème : teal, rose, violet, tout fonctionne. `--st-relief` et `--st-plat` portent la recette ; un élément signature d'app peut les réutiliser. Sur le fond gris, `text-muted`, `text-faint` et `accent-text` sont remontés d'un cran pour rester lisibles : un texte discret posé dans le panneau garde 4,5:1.
