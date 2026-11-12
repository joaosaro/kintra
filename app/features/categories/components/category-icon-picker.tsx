import { useTranslation } from "react-i18next";

import { CategoryMark } from "~/components/ui/category-mark";
import { categoryIcons, categoryPalettes } from "~/lib/categories/presets";

import * as styles from "./categories.css";

import type { CategoryPalette } from "~/lib/categories/presets";

export type CategoryIconPickerProps = {
  error?: string;
  palette: CategoryPalette;
  selected: string;
  onChange: (icon: string) => void;
};

export function CategoryIconPicker({
  error,
  palette,
  selected,
  onChange,
}: CategoryIconPickerProps) {
  const { t } = useTranslation();

  return (
    <fieldset className={styles.pickerGroup} aria-describedby={error ? "icon-error" : undefined}>
      <legend className={styles.pickerLegend}>{t("Icon")}</legend>
      <div className={styles.pickerGrid}>
        {categoryIcons.map((icon) => (
          <label className={styles.pickerOption} key={icon}>
            <input
              checked={selected === icon}
              name="icon"
              onChange={() => onChange(icon)}
              type="radio"
              value={icon}
            />
            <CategoryMark category={{ ...categoryPalettes[palette], icon }} label={icon} />
          </label>
        ))}
      </div>
      {error ? (
        <p className={styles.pickerError} id="icon-error">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
