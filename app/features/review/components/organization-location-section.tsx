import { useTranslation } from "react-i18next";

import { Field, Select } from "~/components/ui/field";
import { profileCompletionFieldIds } from "~/features/organizations/components/profile-completion-field-ids";
import { cities } from "~/lib/organizations/cities";

import { AddressAutocomplete } from "./address-autocomplete";
import { NeighborhoodCombobox } from "./neighborhood-combobox";
import * as styles from "./organization-edit-form.css";

import type { EditableSubmission, OrganizationEditErrors } from "./organization-edit-form.types";

type OrganizationLocationSectionProps = {
  errors: OrganizationEditErrors;
  onCityChange: (city: string) => void;
  selectedCity: string;
  submission: EditableSubmission;
};

export function OrganizationLocationSection({
  errors,
  onCityChange,
  selectedCity,
  submission,
}: OrganizationLocationSectionProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{t("Location")}</h2>
      <div className={styles.fields}>
        <Field label={t("City")}>
          <Select
            id={profileCompletionFieldIds.location}
            name="city"
            value={selectedCity}
            onChange={(event) => onCityChange(event.target.value)}
          >
            <option value="">{t("Not specified")}</option>
            {cities.map((city) => (
              <option key={city.key} value={city.key}>
                {city.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("Neighborhood")} error={errors.neighborhood}>
          <NeighborhoodCombobox city={selectedCity} initialValue={submission.neighborhood} />
        </Field>
        <AddressAutocomplete
          initialAddress={submission.address}
          initialLat={submission.latitude}
          initialLng={submission.longitude}
          latError={errors.latitude}
        />
        <Field
          label={t("Location visibility")}
          error={errors.locationVisibility ?? errors.location}
        >
          <div className={styles.radioGroup}>
            <label>
              <input
                type="radio"
                name="locationVisibility"
                value=""
                defaultChecked={!submission.locationVisibility}
              />
              {t("Not specified")}
            </label>
            {(["exact", "approximate", "neighborhood_only"] as const).map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name="locationVisibility"
                  value={value}
                  defaultChecked={submission.locationVisibility === value}
                />
                {value.replaceAll("_", " ")}
              </label>
            ))}
          </div>
        </Field>
      </div>
    </section>
  );
}
