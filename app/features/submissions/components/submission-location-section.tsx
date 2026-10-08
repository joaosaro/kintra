import { useTranslation } from "react-i18next";

import { Field, Select } from "~/components/ui/field";
import { cities } from "~/lib/organizations/cities";

import { AddressAutocomplete } from "./address-autocomplete";
import { ErrorText } from "./error-text";
import { NeighborhoodCombobox } from "./neighborhood-combobox";
import * as styles from "./submission-form.css";

import type { SubmissionFormSectionProps } from "./submission-form.types";

type SubmissionLocationSectionProps = SubmissionFormSectionProps & {
  onCityChange: (city: string) => void;
  selectedCity: string;
};

export function SubmissionLocationSection({
  errors,
  onCityChange,
  selectedCity,
  values,
}: SubmissionLocationSectionProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeading}>
        <span>02</span>
        <div>
          <h2>{t("Place and privacy")}</h2>
          <p>{t("Choose how precisely the location may eventually be shown.")}</p>
        </div>
      </div>
      <div className={styles.fields}>
        <Field label={t("City")}>
          <Select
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
        <div className={styles.fieldset}>
          <span className={styles.fieldLabel}>{t("Neighborhood")}</span>
          <NeighborhoodCombobox city={selectedCity} initialValue={values.neighborhood} />
          <ErrorText>{errors.neighborhood}</ErrorText>
        </div>
        <AddressAutocomplete
          initialAddress={values.address}
          initialLat={values.latitude}
          initialLng={values.longitude}
          latError={errors.latitude}
        />
        <fieldset className={styles.fieldset}>
          <legend>{t("Location privacy")}</legend>
          <label>
            <input
              type="radio"
              name="locationVisibility"
              value=""
              defaultChecked={!values.locationVisibility}
            />
            {t("Not specified")}
          </label>
          <label>
            <input
              type="radio"
              name="locationVisibility"
              value="exact"
              defaultChecked={values.locationVisibility === "exact"}
            />
            {t("Exact address")}
          </label>
          <label>
            <input
              type="radio"
              name="locationVisibility"
              value="approximate"
              defaultChecked={values.locationVisibility === "approximate"}
            />
            {t("Approximate location")}
          </label>
          <label>
            <input
              type="radio"
              name="locationVisibility"
              value="neighborhood_only"
              defaultChecked={values.locationVisibility === "neighborhood_only"}
            />
            {t("Neighborhood only")}
          </label>
          <ErrorText>{errors.locationVisibility ?? errors.location}</ErrorText>
        </fieldset>
      </div>
    </section>
  );
}
