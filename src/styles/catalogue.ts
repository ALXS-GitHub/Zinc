// Zinc — généré depuis styles/ par scripts/build-styles.ts. Ne pas modifier à la main.

/** Les styles de Zinc. Le premier, Panneau, est le style par défaut : il n'a pas de feuille à importer. */
export const STYLES = [
  {
    "id": "panneau",
    "name": "Panneau",
    "family": "calme",
    "supports": [
      "app",
      "ecrit"
    ],
    "summary": "le Zinc classique : nav posée sur le fond, contenu dans un panneau surélevé.",
    "intensities": [],
    "neutral": null
  },
  {
    "id": "net",
    "name": "Net",
    "family": "calme",
    "supports": [
      "app",
      "ecrit"
    ],
    "summary": "bordures fines, aucune ombre, pas de panneau.",
    "intensities": [],
    "neutral": null
  },
  {
    "id": "tempere",
    "name": "Tempéré",
    "family": "calme",
    "supports": [
      "app",
      "ecrit"
    ],
    "summary": "coins plus doux, Plus Jakarta Sans et Outfit, ombres minimales.",
    "intensities": [],
    "neutral": null
  },
  {
    "id": "silent",
    "name": "Silent",
    "family": "calme",
    "supports": [
      "app",
      "ecrit"
    ],
    "summary": "Panneau sans traits : aplats au lieu de contours, tout un peu plus petit.",
    "intensities": [],
    "neutral": null
  },
  {
    "id": "autocollant",
    "name": "Autocollant",
    "family": "expressif",
    "supports": [
      "app",
      "ecrit"
    ],
    "summary": "chaque élément est un sticker : forme encre, liseré blanc épais, tranche d'accent décalée.",
    "intensities": [
      {
        "id": "doux",
        "name": "Doux",
        "summary": "le panneau blanc de Zinc revient, l'effet se concentre sur ce qui est actif ou cliquable. Pour une app ouverte toute la journée."
      }
    ],
    "neutral": null
  },
  {
    "id": "trame",
    "name": "Trame",
    "family": "expressif",
    "supports": [
      "app",
      "ecrit"
    ],
    "summary": "la BD imprimée : contour encre, trame de points, couleur qui déborde du trait.",
    "intensities": [],
    "neutral": null
  },
  {
    "id": "atelier",
    "name": "Atelier",
    "family": "expressif",
    "supports": [
      "app",
      "ecrit"
    ],
    "summary": "le plan d'atelier : papier millimétré, trait fin, repères d'angle, et des hachures sur ce qui est actif.",
    "intensities": [],
    "neutral": null
  },
  {
    "id": "gazette",
    "name": "Gazette",
    "family": "annexe",
    "supports": [
      "ecrit"
    ],
    "summary": "la une d'un journal : romain de presse, lettrine, filets doubles, titres centrés.",
    "intensities": [],
    "neutral": null
  },
  {
    "id": "croquis",
    "name": "Croquis",
    "family": "annexe",
    "supports": [
      "ecrit"
    ],
    "summary": "dessiné au feutre : traits irréguliers, numéros entourés, hachures, titres à la main.",
    "intensities": [],
    "neutral": null
  },
  {
    "id": "surligneur",
    "name": "Surligneur",
    "family": "annexe",
    "supports": [
      "ecrit"
    ],
    "summary": "l'accent passe en coup de surligneur, en Figtree, sur neutre chaud.",
    "intensities": [],
    "neutral": "chaud"
  }
] as const;
export type StyleId = (typeof STYLES)[number]["id"];
export const DEFAULT_STYLE: StyleId = "panneau";
