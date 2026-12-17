// Zinc — généré depuis tokens.json par scripts/build-tokens.ts. Ne pas modifier à la main.

export const THEMES = [
  "light",
  "dark"
] as const;
export type ThemeId = (typeof THEMES)[number];

/** Couleurs par thème. Une valeur `{nom}` est un alias d'un autre token couleur. */
export const color = {
  "bg": {
    "light": "#eef1f6",
    "dark": "#0a0c10"
  },
  "surface": {
    "light": "#ffffff",
    "dark": "#15171b"
  },
  "surface-subtle": {
    "light": "#f9fafc",
    "dark": "#181b1f"
  },
  "surface-muted": {
    "light": "#f1f4f7",
    "dark": "#1d2023"
  },
  "surface-sunken": {
    "light": "#ebeef2",
    "dark": "#090b0e"
  },
  "border": {
    "light": "#e0e3e7",
    "dark": "#292c30"
  },
  "border-strong": {
    "light": "#ced1d5",
    "dark": "#393c40"
  },
  "border-control": {
    "light": "#888b8e",
    "dark": "#696c70"
  },
  "text": {
    "light": "#1b1e23",
    "dark": "#edeef0"
  },
  "text-soft": {
    "light": "#3a3e44",
    "dark": "#c9cbce"
  },
  "text-muted": {
    "light": "#595d61",
    "dark": "#abaeb2"
  },
  "text-faint": {
    "light": "#6a6d71",
    "dark": "#8b8e91"
  },
  "accent": {
    "light": "#f5c518",
    "dark": "#facc15"
  },
  "accent-hover": {
    "light": "#dfb200",
    "dark": "#e4b900"
  },
  "accent-soft": {
    "light": "#f5c51833",
    "dark": "#facc1526"
  },
  "accent-text": {
    "light": "#856900",
    "dark": "#facc15"
  },
  "on-accent": {
    "light": "#1e1500",
    "dark": "#1d1500"
  },
  "focus-ring": {
    "light": "{accent-text}",
    "dark": "{accent}"
  },
  "accent-mark": {
    "light": "#e9ba00",
    "dark": "#facc15"
  },
  "accent-tint": {
    "light": "#fff2cf",
    "dark": "#221c0b"
  },
  "accent-line": {
    "light": "#f5da8c",
    "dark": "#4c3e13"
  },
  "accent-ink": {
    "light": "#795f02",
    "dark": "#fcd34a"
  },
  "danger": {
    "light": "#dc2626",
    "dark": "#f87171"
  },
  "on-danger": {
    "light": "#ffffff",
    "dark": "#1f0707"
  },
  "success": {
    "light": "#15803d",
    "dark": "#4ade80"
  },
  "warning": {
    "light": "#c2410c",
    "dark": "#fb923c"
  },
  "info": {
    "light": "#2563eb",
    "dark": "#60a5fa"
  },
  "success-tint": {
    "light": "#eaf6ee",
    "dark": "#0f2117"
  },
  "success-line": {
    "light": "#bfdfc9",
    "dark": "#1f4a31"
  },
  "success-ink": {
    "light": "#166534",
    "dark": "#4ade80"
  },
  "warning-tint": {
    "light": "#fdeee5",
    "dark": "#26170c"
  },
  "warning-line": {
    "light": "#f3c9ae",
    "dark": "#5a3218"
  },
  "warning-ink": {
    "light": "#9a3412",
    "dark": "#fb923c"
  },
  "danger-tint": {
    "light": "#fdecec",
    "dark": "#261111"
  },
  "danger-line": {
    "light": "#f2c0c0",
    "dark": "#5c2626"
  },
  "danger-ink": {
    "light": "#b91c1c",
    "dark": "#f87171"
  },
  "info-tint": {
    "light": "#eaf1fd",
    "dark": "#0f1a2b"
  },
  "info-line": {
    "light": "#c3d4f5",
    "dark": "#1e3a5f"
  },
  "info-ink": {
    "light": "#1d4ed8",
    "dark": "#60a5fa"
  },
  "code-bg": {
    "light": "{surface}",
    "dark": "{surface-sunken}"
  },
  "code-keyword": {
    "light": "#7c3aed",
    "dark": "#c4a5ff"
  },
  "code-string": {
    "light": "#8a6d00",
    "dark": "#f2cf63"
  },
  "code-number": {
    "light": "#b45309",
    "dark": "#f4a35e"
  },
  "code-function": {
    "light": "#1d4ed8",
    "dark": "#7fb0ff"
  },
  "code-type": {
    "light": "#0f766e",
    "dark": "#5eead4"
  },
  "code-comment": {
    "light": "#6a6d71",
    "dark": "#8b8e91"
  },
  "series-1": {
    "light": "#e5ad00",
    "dark": "#facc15"
  },
  "series-2": {
    "light": "#4361a8",
    "dark": "#7b97d6"
  },
  "series-3": {
    "light": "#0f9480",
    "dark": "#2fbfa6"
  },
  "series-4": {
    "light": "#cc5a3a",
    "dark": "#e0795a"
  },
  "series-5": {
    "light": "#8061bd",
    "dark": "#a58ae0"
  },
  "series-context": {
    "light": "#cdd1d6",
    "dark": "#43464b"
  },
  "schema-data-tint": {
    "light": "#e4f4ee",
    "dark": "#0d2420"
  },
  "schema-data-line": {
    "light": "#1e6b5d",
    "dark": "#3fa58f"
  },
  "schema-data-ink": {
    "light": "#1e6b5d",
    "dark": "#6ee7c8"
  },
  "schema-ai-tint": {
    "light": "#f3eefe",
    "dark": "#1e1533"
  },
  "schema-ai-line": {
    "light": "#7c3aed",
    "dark": "#9f7aea"
  },
  "schema-ai-ink": {
    "light": "#6d28d9",
    "dark": "#c4a5ff"
  },
  "schema-todo-tint": {
    "light": "#fff6ed",
    "dark": "#26180b"
  },
  "schema-todo-line": {
    "light": "#b45309",
    "dark": "#d97706"
  },
  "schema-todo-ink": {
    "light": "#a3480a",
    "dark": "#f4a35e"
  }
} as const;
export type ColorTokenName = keyof typeof color;
export const COLOR_TOKEN_NAMES = Object.keys(color) as ColorTokenName[];

export const shadow = {
  "shadow-sm": {
    "light": "0 1px 2px rgba(16, 24, 40, 0.06)",
    "dark": "0 1px 2px rgba(0, 0, 0, 0.4)"
  },
  "shadow-pop": {
    "light": "0 8px 24px -8px rgba(16, 24, 40, 0.18), 0 2px 6px -2px rgba(16, 24, 40, 0.08)",
    "dark": "0 12px 32px -8px rgba(0, 0, 0, 0.6), 0 2px 6px -2px rgba(0, 0, 0, 0.4)"
  }
} as const;
export type ShadowTokenName = keyof typeof shadow;

export const spacing = {
  "space-1": "4px",
  "space-2": "8px",
  "space-3": "12px",
  "space-4": "16px",
  "space-5": "20px",
  "space-6": "24px",
  "space-8": "32px"
} as const;
export type SpacingTokenName = keyof typeof spacing;

export const radius = {
  "radius-xs": "4px",
  "radius-sm": "6px",
  "radius-md": "8px",
  "radius-lg": "12px",
  "radius-full": "999px"
} as const;
export type RadiusTokenName = keyof typeof radius;

export const size = {
  "control-sm": "28px",
  "control-md": "32px",
  "control-lg": "36px",
  "icon-sm": "14px",
  "icon-md": "16px",
  "chip-height": "22px",
  "tag-height": "20px",
  "checkbox-size": "16px",
  "switch-width": "32px",
  "switch-height": "18px"
} as const;
export type SizeTokenName = keyof typeof size;

export const layout = {
  "sidebar-width": "232px",
  "shell-gap": "6px",
  "rail-width": "56px",
  "header-height": "48px",
  "content-max": "1120px",
  "list-pane-width": "360px"
} as const;
export type LayoutTokenName = keyof typeof layout;

export const fontFamilies = {
  "sans": "\"Hanken Grotesk Variable\", \"Hanken Grotesk\", \"Segoe UI\", ui-sans-serif, system-ui, sans-serif",
  "display": "\"Hanken Grotesk Variable\", \"Hanken Grotesk\", \"Segoe UI\", ui-sans-serif, system-ui, sans-serif",
  "mono": "\"JetBrains Mono Variable\", \"JetBrains Mono\", \"Cascadia Mono\", Consolas, ui-monospace, SFMono-Regular, Menlo, monospace",
  "sans-tempere": "\"Plus Jakarta Sans Variable\", \"Plus Jakarta Sans\", \"Segoe UI\", ui-sans-serif, system-ui, sans-serif",
  "display-tempere": "\"Outfit Variable\", Outfit, \"Segoe UI\", ui-sans-serif, system-ui, sans-serif",
  "surligneur": "\"Figtree Variable\", Figtree, \"Segoe UI\", ui-sans-serif, system-ui, sans-serif"
} as const;
export type FontFamilyName = keyof typeof fontFamilies;

export const typeStyles = {
  "display": {
    "family": "display",
    "fontSize": "22px",
    "lineHeight": "28px",
    "fontWeight": 600,
    "letterSpacing": "-0.01em"
  },
  "title": {
    "family": "sans",
    "fontSize": "15px",
    "lineHeight": "20px",
    "fontWeight": 600,
    "letterSpacing": "0"
  },
  "body": {
    "family": "sans",
    "fontSize": "13.5px",
    "lineHeight": "20px",
    "fontWeight": 400,
    "letterSpacing": "0"
  },
  "label": {
    "family": "sans",
    "fontSize": "13px",
    "lineHeight": "18px",
    "fontWeight": 500,
    "letterSpacing": "0"
  },
  "caption": {
    "family": "sans",
    "fontSize": "12px",
    "lineHeight": "16px",
    "fontWeight": 400,
    "letterSpacing": "0"
  },
  "eyebrow": {
    "family": "sans",
    "fontSize": "11px",
    "lineHeight": "14px",
    "fontWeight": 600,
    "letterSpacing": "0.06em"
  },
  "code": {
    "family": "mono",
    "fontSize": "12.5px",
    "lineHeight": "18px",
    "fontWeight": 400,
    "letterSpacing": "0"
  },
  "doc-title": {
    "family": "display",
    "fontSize": "40px",
    "lineHeight": "1.1",
    "fontWeight": 750,
    "letterSpacing": "-0.025em"
  },
  "doc-section": {
    "family": "sans",
    "fontSize": "22px",
    "lineHeight": "1.25",
    "fontWeight": 700,
    "letterSpacing": "-0.015em"
  },
  "doc-subsection": {
    "family": "sans",
    "fontSize": "16.5px",
    "lineHeight": "1.3",
    "fontWeight": 700,
    "letterSpacing": "0"
  },
  "doc-lead": {
    "family": "sans",
    "fontSize": "18px",
    "lineHeight": "1.5",
    "fontWeight": 400,
    "letterSpacing": "0"
  },
  "doc-body": {
    "family": "sans",
    "fontSize": "15px",
    "lineHeight": "1.62",
    "fontWeight": 400,
    "letterSpacing": "0"
  },
  "doc-small": {
    "family": "sans",
    "fontSize": "13px",
    "lineHeight": "1.5",
    "fontWeight": 400,
    "letterSpacing": "0"
  },
  "doc-code": {
    "family": "mono",
    "fontSize": "13px",
    "lineHeight": "1.65",
    "fontWeight": 400,
    "letterSpacing": "0"
  },
  "print-body": {
    "family": "sans",
    "fontSize": "14px",
    "lineHeight": "1.5",
    "fontWeight": 400,
    "letterSpacing": "0"
  },
  "print-section": {
    "family": "sans",
    "fontSize": "21px",
    "lineHeight": "1.25",
    "fontWeight": 700,
    "letterSpacing": "-0.015em"
  }
} as const;
export type TypeStyleName = keyof typeof typeStyles;

/** Variantes de style et leurs surcharges de tokens. */
export const variants = {
  "net": {
    "name": "Net",
    "tokens": {
      "radius-lg": "10px"
    }
  },
  "tempere": {
    "name": "Tempéré",
    "tokens": {
      "radius-xs": "6px",
      "radius-sm": "8px",
      "radius-md": "12px",
      "radius-lg": "14px",
      "font-sans": "{sans-tempere}",
      "font-display": "{display-tempere}"
    }
  },
  "silent": {
    "name": "Silent",
    "tokens": {
      "radius-lg": "10px",
      "control-sm": "24px",
      "control-md": "28px",
      "control-lg": "32px",
      "sidebar-width": "208px",
      "icon-md": "15px",
      "type-display-size": "18px",
      "type-display-line": "24px",
      "type-body-size": "13px",
      "type-eyebrow-size": "11.5px",
      "type-eyebrow-weight": "500",
      "type-eyebrow-tracking": "0"
    }
  },
  "surligneur": {
    "name": "Surligneur",
    "tokens": {
      "radius-lg": "8px",
      "font-sans": "{surligneur}",
      "font-display": "{surligneur}"
    }
  }
} as const;
export type VariantId = keyof typeof variants;

export type TokenName =
  | ColorTokenName
  | ShadowTokenName
  | SpacingTokenName
  | RadiusTokenName
  | SizeTokenName
  | LayoutTokenName;

/** Référence CSS d'un token : `cssVar("surface")` → `"var(--surface)"`. */
export function cssVar(name: TokenName | `font-${FontFamilyName}`): string {
  return `var(--${name})`;
}
