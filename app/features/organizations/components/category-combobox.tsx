import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Combobox } from "~/components/ui/combobox";
import { categories } from "~/lib/organizations/fixtures";

export function CategoryCombobox({ initialSelected }: { initialSelected: string[] }) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string[]>(() => [...new Set(initialSelected)]);

  return (
    <>
      {selected.map((value) => (
        <input key={value} type="hidden" name="categories" value={value} />
      ))}
      <Combobox
        allowCustomValue
        createLabel={(value) => t('Add "{{value}}"', { value })}
        inputLabel={t("Category")}
        multiple
        onChange={(value) => setSelected(value as string[])}
        options={categories.map((category) => ({
          label: t(category.label),
          value: category.key,
        }))}
        placeholder={t("Search or add a category...")}
        removeLabel={(option) => `${t("Remove")} ${option.label}`}
        value={selected}
      />
    </>
  );
}
