import { useState } from "react";

import { Combobox } from "~/components/ui/combobox";
import { cities } from "~/lib/organizations/cities";

export function NeighborhoodCombobox({
  city,
  initialValue,
}: {
  city: string;
  initialValue: string;
}) {
  const [selected, setSelected] = useState(initialValue);

  const cityData = cities.find((c) => c.key === city) ?? cities[0];
  const neighborhoods = (cityData.neighborhoods as string[]) || [];

  return (
    <>
      {selected ? <input type="hidden" name="neighborhood" value={selected} /> : null}
      <Combobox
        allowCustomValue
        inputLabel="Neighborhood"
        onChange={(value) => setSelected(value as string)}
        options={neighborhoods.map((neighborhood) => ({
          label: neighborhood,
          value: neighborhood,
        }))}
        placeholder="Search neighborhoods..."
        value={selected}
      />
    </>
  );
}
