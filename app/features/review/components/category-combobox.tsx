import { useState } from "react";

import { Combobox } from "~/components/ui/combobox";
import { categories } from "~/lib/organizations/fixtures";

export function CategoryCombobox({ initialSelected }: { initialSelected: string[] }) {
  const [selected, setSelected] = useState<string[]>(() => [...new Set(initialSelected)]);

  return (
    <>
      {selected.map((value) => (
        <input key={value} type="hidden" name="categories" value={value} />
      ))}
      <Combobox
        allowCustomValue
        inputLabel="Categories"
        multiple
        onChange={(value) => setSelected(value as string[])}
        options={categories.map((category) => ({
          label: category.label,
          value: category.key,
        }))}
        placeholder="Search or add a category..."
        value={selected}
      />
    </>
  );
}
