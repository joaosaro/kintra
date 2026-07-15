import { useTranslation } from "react-i18next";

import { Field, Select } from "~/components/ui/field";
import { AddressAutocomplete } from "~/features/review/components/address-autocomplete";
import { cities } from "~/lib/organizations/cities";

import { InlineEditSection } from "./inline-edit-section";
import * as styles from "./organization-profile.css";

import type { OrganizationDetail } from "~/lib/organizations/types";
import type { SubmissionRecord } from "~/lib/submissions/types";

export function LocationEditor({
  locationEdit,
  organization,
}: {
  locationEdit?: SubmissionRecord | null;
  organization: OrganizationDetail;
}) {
  const { t } = useTranslation();
  const editValues = locationEdit ?? {
    address: organization.address,
    city: organization.city,
    latitude: organization.location?.latitude ?? null,
    locationVisibility: organization.location ? "exact" : null,
    longitude: organization.location?.longitude ?? null,
    neighborhood: organization.neighborhood,
  };

  return (
    <InlineEditSection intent="edit:location" title={t("Location")}>
      <div className={styles.inlineColumns}>
        <Field label={t("City")}>
          <Select name="city" defaultValue={editValues.city}>
            {cities.map((city) => (
              <option key={city.key} value={city.key}>
                {city.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("Neighborhood")}>
          <input
            className={styles.inlineInput}
            name="neighborhood"
            defaultValue={editValues.neighborhood}
          />
        </Field>
      </div>
      <AddressAutocomplete
        initialAddress={editValues.address}
        initialLat={editValues.latitude}
        initialLng={editValues.longitude}
      />
      <Field label={t("Location visibility")}>
        <div className={styles.inlineRadioGroup}>
          <label>
            <input
              type="radio"
              name="locationVisibility"
              value=""
              defaultChecked={!editValues.locationVisibility}
            />
            {t("Not specified")}
          </label>
          {(["exact", "approximate", "neighborhood_only"] as const).map((visibility) => (
            <label key={visibility}>
              <input
                type="radio"
                name="locationVisibility"
                value={visibility}
                defaultChecked={editValues.locationVisibility === visibility}
              />
              {visibility.replaceAll("_", " ")}
            </label>
          ))}
        </div>
      </Field>
    </InlineEditSection>
  );
}
