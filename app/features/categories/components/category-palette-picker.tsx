import { useTranslation } from "react-i18next";

import { categoryPaletteIds, categoryPalettes } from "~/lib/categories/presets";

import * as styles from "./categories.css";

export type CategoryPalettePickerProps = {
  error?: string;
  selected: string;
  onChange: (palette: string) => void;
};

export function CategoryPalettePicker({ error, selected, onChange }: CategoryPalettePickerProps) {
  const { t } = useTranslation();

  return (
    <fieldset className={styles.pickerGroup} aria-describedby={error ? "palette-error" : undefined}>
      <legend className={styles.pickerLegend}>{t("Colour")}</legend>
      <div className={styles.pickerGrid}>
        {categoryPaletteIds.map((palette) => {
          const colors = categoryPalettes[palette];

          return (
            <label className={styles.pickerOption} key={palette}>
              <input
                aria-label={palette}
                checked={selected === palette}
                name="palette"
                onChange={() => onChange(palette)}
                type="radio"
                value={palette}
              />
              <span
                aria-hidden="true"
                className={styles.swatch}
                style={{ background: colors.tone, color: colors.text }}
              >
                Aa
              </span>
            </label>
          );
        })}
      </div>
      {error ? (
        <p className={styles.pickerError} id="palette-error">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
