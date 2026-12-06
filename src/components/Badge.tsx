import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export type Tone = "accent" | "success" | "warning" | "danger" | "info" | "neutral";

export interface BadgeProps extends ComponentProps<"span"> {
  /** Ton du badge : `accent` (suit le thème), `success`, `warning`, `danger`, `info`, `neutral`. */
  tone?: Tone;
}

/**
 * Badge coloré : rectangle teinté (`radius-sm`), sans point. Il colore un mot dans un texte, un tableau,
 * une liste (« Bêta », « fait », « v1.2 »). Pour l'état d'un objet dans une interface, préférer la chip.
 */
export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return <span className={cx("zn-badge", tone !== "neutral" && `zn-badge-${tone}`, className)} {...props} />;
}

export type CalloutKind = "note" | "tip" | "warning" | "danger" | "info";

export interface CalloutProps extends Omit<ComponentProps<"div">, "title"> {
  /** `note` (l'accent), `tip` (conseil, vert), `warning` (attention, orange), `danger` (important, rouge), `info` (bleu). */
  kind?: CalloutKind;
  /** Titre court : « Note », « Conseil », « Attention », « Important ». */
  title?: ReactNode;
  /** Bandeau : le titre dans une bande teintée, le texte sur surface. Pour un encadré long. */
  band?: boolean;
}

/** Encadré : fond teinté, filet et icône à la couleur de son ton. Jamais de liseré seul. */
export function Callout({ kind = "note", title, band, className, children, ...props }: CalloutProps) {
  return (
    <div
      role="note"
      className={cx("zn-callout", `zn-callout-${kind}`, band && "zn-callout-band", className)}
      {...props}
    >
      {title != null && <span className="zn-callout-title">{title}</span>}
      {children}
    </div>
  );
}

export interface CodeBlockProps extends Omit<ComponentProps<"figure">, "title"> {
  /** Nom du fichier, ou « Terminal ». */
  title?: ReactNode;
  /** Langage affiché à droite de la barre (`ts`, `bash`, `yaml`…). */
  lang?: string;
  /** Terminal : icône de terminal dans la barre. */
  terminal?: boolean;
  /** Le code. Une chaîne est échappée par React ; des éléments colorés (classes `tok-*` ou Prism) sont rendus tels quels. */
  code: ReactNode;
}

/** Bloc de code clair (fond `code-bg`), barre de titre avec icône, nom et langage. */
export function CodeBlock({ title, lang, terminal, code, className, ...props }: CodeBlockProps) {
  return (
    <figure className={cx("zn-code", terminal && "zn-code-term", className)} {...props}>
      {(title != null || lang) && (
        <figcaption className="zn-code-bar">
          <span>{title ?? (terminal ? "Terminal" : "")}</span>
          {lang && <span className="zn-code-lang">{lang}</span>}
        </figcaption>
      )}
      <pre>
        <code>{code}</code>
      </pre>
    </figure>
  );
}
