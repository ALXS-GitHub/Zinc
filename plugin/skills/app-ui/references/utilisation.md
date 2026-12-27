<!-- Copie de docs/utilisation.md du dépôt Zinc, générée par scripts/build-plugin.ts. NE PAS MODIFIER : changer docs/utilisation.md, puis bun run plugin -->

# Utiliser Zinc dans une app

Zinc se consomme comme un paquet local, `@zinc/ui`, qui exporte ses sources TypeScript et ses feuilles CSS : l'outil de build de l'app (Vite) les compile. Prérequis : React 19, et Tailwind v4 si l'app utilise shadcn/ui.

## Installer

Depuis le dossier de l'app (le dépôt `zinc` cloné à côté des apps) :

```sh
bun add @zinc/ui@file:../Zinc          # app autonome (CortX)
bun add @zinc/ui@file:../../../Zinc    # paquet d'un monorepo (Zorg : apps/web)
```

Ou depuis git, sans clone local : `bun add @zinc/ui@github:ALXS-GitHub/Zinc#<tag>`. Les dépendances de comportement (`radix-ui`, `lucide-react`) et les polices (`@fontsource-variable/*`) viennent avec le paquet.

## Afficher du texte rédigé dans une app

Une page d'aide, un changelog ou une note dans une app prend l'annexe écrite, après `zinc.css` :

```css
@import "@zinc/ui/ecrit.css";     /* titres numérotés, listes, tableaux, citation, notes, chiffres clés… */
```

Le texte se place dans un conteneur `.zn-prose`. Badges, encadrés et blocs de code (`Badge`, `Callout`, `CodeBlock`) sont dans le cœur et n'ont pas besoin de l'annexe. Le catalogue des classes est dans `docs/ecrit/catalogue.md`.

## Brancher les styles

Une seule feuille d'entrée, dans cet ordre :

```css
/* src/index.css */
@import "tailwindcss";            /* si l'app utilise Tailwind */
@import "@zinc/ui/zinc.css";      /* le socle : polices, tokens, base, composants, en Panneau */
@import "@zinc/ui/shadcn.css";    /* si l'app a des composants shadcn/ui */
@import "@zinc/ui/styles/autocollant.css"; /* si l'app prend un autre style que Panneau */
@import "./profil.css";           /* le profil de l'app (facultatif, voir plus bas) */
```

- `zinc.css` regroupe `fonts.css`, `tokens.css` (généré depuis `tokens.json`), la base et les composants `zn-`. Les composants sont dans la couche `components` : un utilitaire Tailwind passé en `className` reste prioritaire.
- Sans Tailwind, importer seulement `zinc.css`. Pour charger les polices autrement, importer `tokens.css` à la place et fournir les polices soi-même.

## Thème : le réglage de l'utilisateur

Le thème (accent, neutre, mode) appartient à l'utilisateur. Le moteur l'applique sur `:root` (variables `color`, `data-theme`, classe `.dark`, `color-scheme`) et l'enregistre dans `localStorage` (`zinc:theme`).

```tsx
import { ThemeSettings, useZincTheme } from "@zinc/ui";

export function App() {
  // Réglage enregistré > défauts de l'app > Zinc (et mode du système).
  const { seed, setSeed } = useZincTheme({ defaults: { accent: { preset: "jaune" } } });
  return <Settings>{/* … */}<ThemeSettings value={seed} onChange={setSeed} /></Settings>;
}
```

Sans React : `initTheme(options)` au démarrage, `setTheme(seed)` depuis les réglages, `buildTheme(seed)` pour obtenir les valeurs sans toucher au DOM (`@zinc/ui/theme`). Pour éviter un flash clair → sombre, poser `themeBootScript()` (une chaîne) dans un `<script>` en tête de `index.html`, avant les styles.

Une app en anglais passe ses libellés à `ThemeSettings` (`labels={{ accent: "Accent", neutral: "Neutral", … }}`) : une app ne mélange pas les langues.

## Composants

```tsx
import { Shell, Sidebar, SidebarBrand, NavItem, Panel, PageHeader, Button } from "@zinc/ui";
import { FolderKanban } from "lucide-react";

<Shell>
  <Sidebar>
    <SidebarBrand>Zorg</SidebarBrand>
    <NavItem asChild active={isProjects}>
      <Link to="/projets"><FolderKanban /> Projets</Link>
    </NavItem>
  </Sidebar>
  <Panel>
    <PageHeader title="Projets" actions={<Button variant="primary">Nouveau projet</Button>} />
    {/* la disposition de la page est libre */}
  </Panel>
</Shell>
```

| Composant | Rôle | Remplace côté shadcn |
| --- | --- | --- |
| `Shell`, `Sidebar`, `SidebarBrand`, `SidebarGroupLabel`, `SidebarFooter`, `NavItem`, `Panel`, `PageHeader` | coquille Panneau | `Sidebar` et la mise en page |
| `Button` (`primary`, `secondary`, `ghost`, `danger` ; `sm`, `md`, `lg` ; `icon`) | actions | `Button` |
| `Field`, `Input`, `Textarea` | champs avec libellé, aide, erreur reliés | `Input`, `Label`, `Field` |
| `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem` | liste déroulante | `Select` |
| `Search` | recherche principale (pilule, raccourci `hotkey="k"`) | — |
| `Tabs`, `TabsList`, `TabsTrigger` (`count`), `TabsContent` | onglets segmentés | `Tabs` |
| `Card`, `CardHeader`, `CardTitle`, `CardMeta`, `CardDescription`, `CardFooter`, `Spacer` | cartes | `Card` |
| `Chip` (`open`, `progress`, `done`, `blocked`), `Tag`, `Kbd` | statut, classement, raccourci | `Badge` |
| `Switch`, `Checkbox` (`label`, état indéterminé) | interrupteur, case | `Switch`, `Checkbox` |
| `Menu`, `MenuTrigger`, `MenuContent`, `MenuItem` (`icon`, `shortcut`, `danger`), `MenuCheckboxItem`, `MenuLabel`, `MenuSeparator` | menu d'actions | `DropdownMenu` |
| `ThemeSettings`, `useZincTheme` | réglage du thème | — |

Le comportement et l'accessibilité viennent de Radix ; le style vient uniquement des classes `zn-` et des tokens. Les classes sont aussi utilisables sans React (`class="zn-btn zn-btn-primary"`), comme dans les planches de la vitrine.

## La couche shadcn/ui

`@zinc/ui/shadcn.css` fait deux choses, pour que les composants shadcn existants deviennent des composants Zinc sans être réécrits :

1. **Couleurs, coins, ombres, polices.** Les tokens sont branchés sur les variables de shadcn (`--background`, `--primary`, `--muted`, `--input`, `--ring`, `--sidebar-*`, `--chart-*`…) et sur les utilitaires Tailwind (`text-xs` / `text-sm` compris).
2. **Mesures imposées.** Chaque composant shadcn v4 porte un attribut `data-slot` (`button`, `input`, `select-trigger`, `tabs-list`, `card`, `checkbox`, `switch`, `badge`, `dropdown-menu-item`, `dialog-content`…), et souvent `data-size` / `data-variant`. La couche s'en sert pour imposer les mesures Zinc, quelles que soient les classes du composant : boutons à `control-md` (`sm` → `control-sm`, `lg` → `control-lg`, icônes carrées), champs et listes à `control-md` avec contour `border-control` et focus Zinc, onglets segmentés, cartes `surface-subtle` en `radius-md` sans ombre, cases et interrupteurs aux tailles Zinc, menus et listes en `shadow-pop` avec items `control-md`, badges au gabarit d'un tag, variantes Net, Tempéré et Silent comprises. Ces règles sont dans une couche CSS déclarée après `utilities` : un `h-10` ou un `rounded-xl` passé en `className` à un composant shadcn ne change rien.

- **Exception : le padding horizontal des champs** (`input`, `textarea`, `select-trigger`) n'est pas imposé : il vaut `space-3` par défaut, sous les utilitaires, pour qu'une icône posée dans le champ (recherche, mot de passe) réserve sa place avec `pl-9` / `pr-9`.
- **Un bouton shadcn passé en `asChild`** à un déclencheur (`<DropdownMenuTrigger asChild><Button/></DropdownMenuTrigger>`) prend le `data-slot` du déclencheur : il est quand même reconnu, par ses `data-variant` et `data-size`.
- **Variantes shadcn → Zinc.** `default` = bouton principal, `outline` = bouton secondaire, `ghost`, `destructive` (texte `on-danger`), `link` (texte `accent-text`).
- **Composants shadcn sans `data-slot`** (installés avant la v4, comme le `packages/ui` actuel de Zorg) : la couche ne leur impose rien. Les remplacer par le composant Zinc équivalent, ou les mettre à jour avec la CLI shadcn.
- **Une collision de nom.** Pour shadcn, `accent` est un fond de survol ; pour Zinc, c'est l'aplat. La variable `--accent` reste celle de Zinc ; l'utilitaire `bg-accent` pointe sur `surface-muted`. En Tailwind, l'aplat Zinc s'écrit `bg-primary`, et `text-primary` donne `accent-text` (lisible).
- La démo (vue « shadcn ») pose chaque composant shadcn à côté de son équivalent Zinc ; `bun run shots` mesure leurs hauteurs, largeurs et coins dans les trois styles et échoue au moindre écart.
- Les tokens Zinc existent aussi sous leur nom en Tailwind : `bg-surface`, `bg-surface-subtle`, `text-text-muted`, `border-border-control`, `text-accent-text`, `h-control-md`, `w-sidebar`, `max-w-content`…
- La variante `dark:` suit `.dark` et `[data-theme="dark"]`.

## Styles

```html
<html data-style="autocollant" data-intensity="doux">   <!-- toute l'app -->
<section data-style="net">                              <!-- une zone -->
```

Sans attribut, c'est Panneau. Le catalogue est dans `docs/styles.md`. Un style vaut pour les composants Zinc **et** pour les composants shadcn (la couche est générée à partir des mêmes règles).

`zinc.css` ne contient que le socle, en Panneau. Chaque autre style est une feuille à importer après, qui amène ses polices : `@zinc/ui/styles/autocollant.css`. `@zinc/ui/styles.css` les charge tous.

Laisser l'utilisateur choisir (importer alors `styles.css`) :

```tsx
import { StyleSettings, initStyle } from "@zinc/ui";

initStyle({ defaults: { style: "autocollant", intensity: "doux" } });   // au démarrage : le choix enregistré, sinon celui-ci
<StyleSettings />                                                        // dans les réglages
```

`styleBootScript()`, dans un `<script>` en tête de page, applique le style avant le premier affichage.

## Le profil d'une app

Par défaut, une app applique Zinc tel quel. Son profil, quand il existe, est une petite feuille posée après Zinc, et les graines par défaut passées au moteur. Gabarit (les valeurs sont à décider app par app) :

```css
/* profil.css — posé après @zinc/ui/zinc.css */
:root {
  --font-display: "<Police display>", var(--font-sans);   /* titre de page et nom de l'app */
}
/* data-style="…" sur <html>, si besoin */
/* styles de l'élément signature, construits avec les tokens existants */
```

```tsx
useZincTheme({ defaults: { neutral: "<neutre>", accent: { preset: "<accent>" } } });
```

Jamais : redéfinir un token de couleur à la main, changer les hauteurs de contrôle, la grille, les états ou les seuils de contraste, copier un composant pour le modifier.

## Faire évoluer Zinc

Tout se passe dans le dépôt `zinc`, puis `/design-sync` met la vitrine à jour.

| Pour… | Modifier | Puis |
| --- | --- | --- |
| une valeur (espacement, coin, couleur par défaut, police) | `tokens.json` | `bun run tokens` |
| un préréglage d'accent ou un neutre | `src/theme/engine.ts` (`ACCENT_PRESETS`, `NEUTRALS`) | `bun test` (contrastes) |
| un style, ou un nouveau | `styles/<id>/` (contrat : `styles/README.md`) | `bun run generer`, `bun run shots <id>`, `bun run apercus` |
| un composant | `src/components/*.tsx` et `src/socle/components.css` | `bun run shots` |
| le guide | `docs/` | — |

`bun run build` vérifie tout : tokens générés à jour, typecheck, tests de contraste, build de la démo, export de la vitrine. `bun run demo` lance la démo ; `bun run shots` en prend les captures (test visuel, `.showcase/shots/`).

## Passer de Zinc 0.x à 1.0

| Avant | Maintenant |
| --- | --- |
| `data-variant="net"` (`tempere`, `silent`) | `data-style="net"` (`tempere`, `silent`), **et** `@import "@zinc/ui/styles/net.css"` après `zinc.css` et `shadcn.css` |
| écrit : `data-variant="surligneur"` ; doc-site : `"variant": "surligneur"` | `data-style="surligneur"` ; `"style": "surligneur"` (les scripts des skills convertissent seuls) |
| `tokens.json` › `variants` | `styles/<id>/style.json` › `tokens` |
| import direct d'un fichier de `src/styles/` | les entrées du paquet : `@zinc/ui/zinc.css`, `tokens.css`, `fonts.css`, `styles.css`, `styles/<id>.css`, `shadcn.css` |

Rien ne change pour les composants React, le moteur de thème et les noms de tokens. `data-variant` n'est plus lu par Zinc : il entrait en conflit avec l'attribut du même nom que pose shadcn.
