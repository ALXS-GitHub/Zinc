<!-- Copie de docs/planches/Dispositions.md du dépôt Zinc, générée par scripts/build-plugin.ts. NE PAS MODIFIER : changer docs/planches/Dispositions.md, puis bun run plugin -->

Planche d'exploration : quatre squelettes d'app (couche Disposition), dessinés avec les tokens du système mais sans style ni couleur propres.

- **Sidebar + contenu** : disposition actuelle de Zorg et CortX. `sidebar-width`, `header-height`, gouttière `space-6`.
- **Rail + panneau** : rail d'icônes `rail-width` pour changer d'espace, panneau contextuel `sidebar-width`, contenu.
- **Barre supérieure + contenu centré** : navigation en haut, contenu limité à `content-max`.
- **Liste / détail** : colonne `list-pane-width` + panneau de détail.

Ce sont des repères, pas des règles : chaque page choisit sa disposition selon son contenu, et une même app en mélange plusieurs (par exemple « Barre supérieure + contenu centré » pour les réglages, « Liste / détail » pour les tickets).
