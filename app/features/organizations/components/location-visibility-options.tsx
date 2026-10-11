import { useTranslation } from "react-i18next";

import * as styles from "./location-visibility-options.css";

import type { LocationVisibility } from "~/lib/organizations/location-privacy";

type LocationVisibilityOptionsProps = {
  value: LocationVisibility | null;
};

/** Radio options for how precisely the public map shows an organization. */
export function LocationVisibilityOptions({ value }: LocationVisibilityOptionsProps) {
  const { t } = useTranslation();
  const options: Array<{ hint: string; label: string; value: LocationVisibility | "" }> = [
    {
      hint: t("A pin at the address."),
      label: t("Exact address"),
      value: "exact",
    },
    {
      hint: t("The neighborhood's area, without the address."),
      label: t("Neighborhood"),
      value: "neighborhood",
    },
    {
      hint: t("Only the city's area."),
      label: t("City"),
      value: "city",
    },
    {
      hint: t("Not shown on the map."),
      label: t("Not specified"),
      value: "",
    },
  ];

  return (
    <div className={styles.options}>
      {options.map((option) => (
        <label className={styles.option} key={option.value || "none"}>
          <input
            defaultChecked={(value ?? "") === option.value}
            name="locationVisibility"
            type="radio"
            value={option.value}
          />
          <strong>{option.label}</strong>
          <span>{option.hint}</span>
        </label>
      ))}
    </div>
  );
}
