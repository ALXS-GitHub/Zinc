import { ToggleGroup } from "radix-ui";
import { useCallback, useState } from "react";
import { APP_STYLES, DEFAULT_STYLE, STYLE_STORAGE_KEY, type StyleChoice, type StyleId, initStyle, setStyle, styleById } from "../theme/style";
import { cx } from "./cx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select";

/** Style courant, appliqué sur `:root` et enregistré localement. À appeler une fois, en haut de l'app. */
export function useZincStyle(options: { defaults?: StyleChoice; storageKey?: string } = {}) {
  const key = options.storageKey ?? STYLE_STORAGE_KEY;
  const [style, setState] = useState<StyleChoice>(() => initStyle(options.defaults ?? { id: DEFAULT_STYLE }, key));
  const change = useCallback(
    (next: StyleChoice) => {
      setStyle(next, key);
      setState(next);
    },
    [key],
  );
  return { style, setStyle: change } as const;
}

export interface StyleSettingsProps {
  value: StyleChoice;
  onChange: (choice: StyleChoice) => void;
  /** Les styles proposés : ceux dont l'app importe la feuille. Tous par défaut (@zinc/ui/styles.css). */
  styles?: readonly StyleId[];
  labels?: Partial<{ style: string; intensity: string; normal: string }>;
  className?: string;
}

/** Choix du style par l'utilisateur, avec son intensité s'il en a une. */
export function StyleSettings({ value, onChange, styles, labels, className }: StyleSettingsProps) {
  const text = { style: "Style", intensity: "Intensité", normal: "Normal", ...labels };
  const list = styles ? APP_STYLES.filter((s) => styles.includes(s.id)) : APP_STYLES;
  const intensities = styleById(value.id)?.intensities ?? [];
  return (
    <div className={cx("zn-theme-settings", className)}>
      <div className="zn-theme-row">
        <span className="zn-field-label">{text.style}</span>
        <Select value={value.id} onValueChange={(id) => onChange({ id: id as StyleId })}>
          <SelectTrigger aria-label={text.style}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {list.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {intensities.length ? (
        <div className="zn-theme-row">
          <span className="zn-field-label" id="zn-style-intensity">
            {text.intensity}
          </span>
          <ToggleGroup.Root
            type="single"
            className="zn-tabs-list"
            aria-labelledby="zn-style-intensity"
            value={value.intensity ?? "normal"}
            onValueChange={(v) => {
              if (v) onChange(v === "normal" ? { id: value.id } : { id: value.id, intensity: v });
            }}
          >
            {intensities.map((i) => (
              <ToggleGroup.Item key={i.id} value={i.id} className="zn-tab">
                {i.name}
              </ToggleGroup.Item>
            ))}
            <ToggleGroup.Item value="normal" className="zn-tab">
              {text.normal}
            </ToggleGroup.Item>
          </ToggleGroup.Root>
        </div>
      ) : null}
    </div>
  );
}
