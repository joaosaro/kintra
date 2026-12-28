import { useTranslation } from "react-i18next";

import { Field, TextInput } from "~/components/ui/field";

import * as styles from "./organization-edit-form.css";

import type { OrganizationEditErrors } from "./organization-edit-form.types";

type PublicationSettingsSectionProps = {
  acronym: string | null;
  errors: OrganizationEditErrors;
  onSlugChange: (slug: string) => void;
  slug: string;
};

export function PublicationSettingsSection({
  acronym,
  errors,
  onSlugChange,
  slug,
}: PublicationSettingsSectionProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{t("Publication settings")}</h2>
      <div className={styles.fields}>
        <Field
          label={t("URL slug")}
          hint={t("Used in the public URL: /organizations/{slug}")}
          error={errors.slug}
          after={
            slug ? (
              <span className={styles.slugPreview} data-replay="mask">
                /organizations/{slug}
              </span>
            ) : undefined
          }
        >
          <TextInput
            type="text"
            name="slug"
            value={slug}
            onChange={(event) =>
              onSlugChange(
                event.target.value
                  .toLowerCase()
                  .replace(/\s+/g, "-")
                  .replace(/[^a-z0-9-]/g, ""),
              )
            }
            placeholder="e.g. rizoma-cooperativa"
          />
        </Field>
        <Field
          label={t("Acronym")}
          hint={t("Optional short name (e.g. CAIS, LxFactory)")}
          error={errors.acronym}
        >
          <TextInput
            type="text"
            name="acronym"
            defaultValue={acronym ?? ""}
            placeholder={t("Optional")}
          />
        </Field>
      </div>
    </section>
  );
}
