import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Combobox } from "~/components/ui/combobox";
import { cities } from "~/lib/organizations/cities";

export function NeighborhoodCombobox({
  city,
  initialValue,
  onChange,
}: {
  city: string;
  initialValue: string;
  onChange?: (neighborhood: string) => void;
}) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState(initialValue);

  const cityData = cities.find((item) => item.key === city);
  const neighborhoods = (cityData?.neighborhoods as string[] | undefined) ?? [];

  return (
    <>
      {selected ? <input type="hidden" name="neighborhood" value={selected} /> : null}
      <Combobox
        allowCustomValue
        createLabel={(value) => t('Add "{{value}}"', { value })}
        inputLabel={t("Neighborhood")}
        onChange={(value) => {
          setSelected(value as string);
          onChange?.(value as string);
        }}
        options={neighborhoods.map((neighborhood) => ({
          label: neighborhood,
          value: neighborhood,
        }))}
        placeholder={t("Search neighborhoods...")}
        removeLabel={(option) => `${t("Remove")} ${option.label}`}
        value={selected}
      />
    </>
  );
}
