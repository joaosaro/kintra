import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Combobox } from "~/components/ui/combobox";
import { useCategories } from "~/lib/categories/use-categories";

export function CategoryCombobox({ initialSelected }: { initialSelected: string[] }) {
  const { t } = useTranslation();
  const categories = useCategories();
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
        options={categories.list.map((category) => ({
          label: category.label,
          value: category.key,
        }))}
        placeholder={t("Search or add a category...")}
        removeLabel={(option) => `${t("Remove")} ${option.label}`}
        value={selected}
      />
    </>
  );
}
