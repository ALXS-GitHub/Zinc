<!-- Copie de docs/composants/Badge.md du dépôt Zinc, générée par scripts/build-plugin.ts. NE PAS MODIFIER : changer docs/composants/Badge.md, puis bun run plugin -->

Badge coloré, encadré et bloc de code : trois composants du cœur, communs aux apps et à l'annexe écrite.

- **Badge** (`zn-badge` + `zn-badge-accent|success|warning|danger|info`, neutre sans classe) : rectangle teinté, `radius-sm`, hauteur `tag-height`, filet et texte à l'encre du ton (`*-tint`, `*-line`, `*-ink`), **sans point**. Il colore un mot dans un texte, un tableau, une liste (« Bêta », « fait », « v1.2 »). Ce n'est pas une chip : la **chip** (pilule avec point) donne l'état d'un objet dans une interface ; le **tag** classe sans rien signaler.
- **Encadré** (`zn-callout` + `zn-callout-note|tip|warning|danger|info`, titre `zn-callout-title`) : fond teinté, filet et icône Lucide à la couleur du ton, `radius-md`. La **note** est à l'accent : fond, filet, titre et icône suivent le thème. `zn-callout-band` : le titre dans une bande teintée, le texte sur `surface`, pour un encadré long. Jamais de liseré seul sur le côté.
- **Bloc de code** (`zn-code`, `zn-code-term` pour un terminal) : clair en clair (`code-bg` = `surface`), le plan le plus profond en sombre ; cadre `border-strong` à `radius-md` ; barre `zn-code-bar` en `surface-subtle` avec icône, nom et langage (`zn-code-lang`). Coloration par les tokens `code-*` (classes Prism ou `tok-*`), toutes ≥ 4,5:1 sur `code-bg`.

**React** : `<Badge tone="success">Stable</Badge>` ; `<Callout kind="note" title="Note">…</Callout>` (`band` pour le bandeau) ; `<CodeBlock title="lib/backup.ts" lang="ts" code={…} />` (`terminal` pour un terminal).
