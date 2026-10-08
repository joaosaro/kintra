import { useTranslation } from "react-i18next";

import { Field, Select, TextArea, TextInput } from "~/components/ui/field";
import { LogoDropzone } from "~/components/ui/image-dropzone";
import { ImportantBadge } from "~/features/organizations/components/important-badge";
import { profileCompletionFieldIds as fieldIds } from "~/features/organizations/components/profile-completion-field-ids";
import { organizationLegalForms, organizationTypes } from "~/lib/organizations/types";

import { CategoryCombobox } from "./category-combobox";
import { legalFormLabels, organizationTypeLabels } from "./organization-edit-form-options";
import * as styles from "./organization-edit-form.css";

import type {
  EditableSubmission,
  OrganizationEditErrors,
  OrganizationEditMedia,
} from "./organization-edit-form.types";

type OrganizationIdentitySectionProps = {
  canEditEntityType: boolean;
  canManageMedia: boolean;
  errors: OrganizationEditErrors;
  logo: OrganizationEditMedia["logo"];
  submission: EditableSubmission;
};

export function OrganizationIdentitySection({
  canEditEntityType,
  canManageMedia,
  errors,
  logo,
  submission,
}: OrganizationIdentitySectionProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{t("About the community")}</h2>
      <div className={styles.fields}>
        <div className={styles.identityRow}>
          <Field label={t("Organization name")} error={errors.name} required>
            <TextInput type="text" name="name" defaultValue={submission.name} required />
          </Field>
          {canManageMedia ? (
            <div id={fieldIds.logo}>
              <LogoDropzone existingLogo={logo} organizationName={submission.name} />
            </div>
          ) : null}
        </div>
        <Field
          label={
            <>
              {t("Description")} <ImportantBadge />
            </>
          }
          error={errors.description}
        >
          <TextArea
            id={fieldIds.description}
            name="description"
            rows={5}
            defaultValue={submission.description}
          />
        </Field>
        <Field
          label={
            <>
              {t("Entrance criteria")} <ImportantBadge />
            </>
          }
        >
          <TextArea
            id={fieldIds.entranceCriteria}
            name="entranceCriteria"
            rows={4}
            defaultValue={submission.entranceCriteria ?? ""}
          />
        </Field>
        <div className={styles.columns}>
          <Field label={t("Legal form")} hint={t("Optional")} error={errors.organizationLegalForm}>
            <Select
              name="organizationLegalForm"
              defaultValue={submission.organizationLegalForm ?? ""}
            >
              <option value="">{t("Select legal form")}</option>
              {organizationLegalForms.map((legalForm) => (
                <option key={legalForm} value={legalForm}>
                  {t(legalFormLabels[legalForm])}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("Entity type")} error={errors.organizationType} required>
            {canEditEntityType ? (
              <Select
                name="organizationType"
                defaultValue={submission.organizationType ?? ""}
                required
              >
                {organizationTypes.map((organizationType) => (
                  <option key={organizationType} value={organizationType}>
                    {t(organizationTypeLabels[organizationType])}
                  </option>
                ))}
              </Select>
            ) : (
              <>
                <input
                  type="hidden"
                  name="organizationType"
                  value={submission.organizationType ?? ""}
                />
                <TextInput
                  readOnly
                  value={
                    submission.organizationType
                      ? t(organizationTypeLabels[submission.organizationType])
                      : ""
                  }
                />
              </>
            )}
          </Field>
        </div>
        <Field label={t("Categories")} error={errors.category}>
          <div id={fieldIds.category}>
            <CategoryCombobox
              initialSelected={[
                ...(submission.category ? [submission.category] : []),
                ...submission.categories,
              ]}
            />
          </div>
        </Field>
      </div>
    </section>
  );
}
