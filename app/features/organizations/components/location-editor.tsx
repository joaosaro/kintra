import { useTranslation } from "react-i18next";

import { Field, Select, TextInput } from "~/components/ui/field";
import { cities } from "~/lib/organizations/cities";

import { InlineEditSection } from "./inline-edit-section";
import * as styles from "./organization-profile.css";

import type { OrganizationDetail } from "~/lib/organizations/types";

export function LocationEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();

  return (
    <InlineEditSection intent="edit:location" title={t("Location")}>
      <div className={styles.inlineColumns}>
        <Field label={t("City")}>
          <Select name="city" defaultValue={organization.city}>
            {cities.map((city) => (
              <option key={city.key} value={city.key}>
                {city.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("Neighborhood")}>
          <TextInput name="neighborhood" defaultValue={organization.neighborhood} />
        </Field>
      </div>
      <Field label={t("Address")}>
        <TextInput name="address" defaultValue={organization.address} />
      </Field>
      <div className={styles.inlineColumns}>
        <Field label={t("Latitude")}>
          <TextInput
            name="latitude"
            inputMode="decimal"
            defaultValue={organization.location?.latitude ?? ""}
          />
        </Field>
        <Field label={t("Longitude")}>
          <TextInput
            name="longitude"
            inputMode="decimal"
            defaultValue={organization.location?.longitude ?? ""}
          />
        </Field>
      </div>
    </InlineEditSection>
  );
}
