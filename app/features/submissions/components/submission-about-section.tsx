import { useTranslation } from "react-i18next";

import { Field, Select, TextArea, TextInput } from "~/components/ui/field";
import { LogoDropzone } from "~/components/ui/image-dropzone";
import { ImportantBadge } from "~/features/organizations/components/important-badge";
import { organizationLegalForms } from "~/lib/organizations/types";

import { CategoryCombobox } from "./category-combobox";
import { ErrorText } from "./error-text";
import { legalFormLabels, type TKey } from "./submission-form-options";
import * as styles from "./submission-form.css";

import type { SubmissionFormSectionProps } from "./submission-form.types";
import type { SubmissionLogo } from "~/lib/submissions/types";

type SubmissionAboutSectionProps = SubmissionFormSectionProps & {
  isAuthenticated: boolean;
  logo: SubmissionLogo | null;
  onNewLogoChange: (hasNewLogo: boolean) => void;
  retryLogoUpload: boolean;
};

export function SubmissionAboutSection({
  errors,
  isAuthenticated,
  logo,
  onNewLogoChange,
  retryLogoUpload,
  values,
}: SubmissionAboutSectionProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeading}>
        <span>01</span>
        <div>
          <h2>{t("About the community")}</h2>
          <p>{t("Basic information people will use to understand it.")}</p>
        </div>
      </div>
      <div className={styles.fields}>
        <div className={styles.identityRow}>
          <Field
            label={t("Organization name")}
            error={errors.name ? t(errors.name as TKey) : undefined}
            required
          >
            <TextInput name="name" defaultValue={values.name} required />
          </Field>
          {isAuthenticated ? (
            <LogoDropzone
              existingLogo={logo}
              onNewMediaChange={onNewLogoChange}
              organizationName={values.name}
              retryUpload={retryLogoUpload}
            />
          ) : null}
        </div>
        <Field
          label={
            <>
              {t("Description")} <ImportantBadge />
            </>
          }
          error={errors.description ? t(errors.description as TKey) : undefined}
        >
          <TextArea name="description" rows={6} defaultValue={values.description} />
        </Field>
        <Field
          label={
            <>
              {t("Entrance criteria")} <ImportantBadge />
            </>
          }
        >
          <TextArea name="entranceCriteria" rows={4} defaultValue={values.entranceCriteria ?? ""} />
        </Field>
        <Field
          label={t("Legal form")}
          hint={t("Optional")}
          error={errors.organizationLegalForm ? t(errors.organizationLegalForm as TKey) : undefined}
        >
          <Select name="organizationLegalForm" defaultValue={values.organizationLegalForm ?? ""}>
            <option value="">{t("Select legal form")}</option>
            {organizationLegalForms.map((legalForm) => (
              <option key={legalForm} value={legalForm}>
                {t(legalFormLabels[legalForm])}
              </option>
            ))}
          </Select>
        </Field>
        <div className={styles.fieldset}>
          <span className={styles.fieldLabel}>{t("Category")}</span>
          <span className={styles.fieldHint}>
            {t("You can select or add multiple categories.")}
          </span>
          <CategoryCombobox
            initialSelected={[...(values.category ? [values.category] : []), ...values.categories]}
          />
          <ErrorText>{errors.category}</ErrorText>
        </div>
      </div>
    </section>
  );
}
