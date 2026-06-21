import { useTranslation } from "react-i18next";

import { Field, Select, TextArea, TextInput } from "~/components/ui/field";
import { Tabs } from "~/components/ui/tabs";
import { useLocale } from "~/lib/i18n-react";
import { categories } from "~/lib/organizations/fixtures";
import { organizationLegalForms, organizationTypes } from "~/lib/organizations/types";

import { InlineEditSection } from "./inline-edit-section";
import { organizationLegalFormLabels, organizationTypeLabels } from "./organization-profile-data";
import * as styles from "./organization-profile.css";

import type { OrganizationDetail } from "~/lib/organizations/types";

export function AboutEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const additionalCategories = organization.categories
    .filter((category) => category !== organization.primaryCategory)
    .join(", ");
  const hasLocalizedDescription = Boolean(organization.descriptionPt || organization.descriptionEn);
  const descriptionSourceLocale = organization.descriptionFallbackLocale ?? locale;
  const descriptionPt =
    organization.descriptionPt ||
    (!hasLocalizedDescription && descriptionSourceLocale === "pt" ? organization.description : "");
  const descriptionEn =
    organization.descriptionEn ||
    (!hasLocalizedDescription && descriptionSourceLocale === "en" ? organization.description : "");
  const hasLocalizedEntranceCriteria = Boolean(
    organization.entranceCriteriaPt || organization.entranceCriteriaEn,
  );
  const entranceCriteriaSourceLocale = organization.entranceCriteriaFallbackLocale ?? locale;
  const entranceCriteriaPt =
    organization.entranceCriteriaPt ||
    (!hasLocalizedEntranceCriteria && entranceCriteriaSourceLocale === "pt"
      ? organization.entranceCriteria
      : "");
  const entranceCriteriaEn =
    organization.entranceCriteriaEn ||
    (!hasLocalizedEntranceCriteria && entranceCriteriaSourceLocale === "en"
      ? organization.entranceCriteria
      : "");
  const localeHasContent =
    locale === "pt"
      ? Boolean(descriptionPt || entranceCriteriaPt)
      : Boolean(descriptionEn || entranceCriteriaEn);
  const otherLanguage: "en" | "pt" = locale === "pt" ? "en" : "pt";
  const otherLanguageHasContent =
    otherLanguage === "pt"
      ? Boolean(descriptionPt || entranceCriteriaPt)
      : Boolean(descriptionEn || entranceCriteriaEn);
  const defaultLanguage = localeHasContent
    ? locale
    : otherLanguageHasContent
      ? otherLanguage
      : locale;

  return (
    <InlineEditSection intent="edit:about" title={t("About")}>
      <Field label={t("Organization name")}>
        <TextInput name="name" defaultValue={organization.name} />
      </Field>
      <Tabs
        label={t("Language")}
        defaultValue={defaultLanguage}
        keepMounted
        tabs={[
          {
            id: "pt",
            label: "Português",
            content: (
              <div className={styles.inlineFields}>
                <Field label={t("Description")}>
                  <TextArea name="descriptionPt" rows={5} defaultValue={descriptionPt} lang="pt" />
                </Field>
                <Field label={t("Entrance criteria")} hint={t("Optional")}>
                  <TextArea
                    name="entranceCriteriaPt"
                    rows={3}
                    defaultValue={entranceCriteriaPt ?? ""}
                    lang="pt"
                  />
                </Field>
              </div>
            ),
          },
          {
            id: "en",
            label: "English",
            content: (
              <div className={styles.inlineFields}>
                <Field label={t("Description")}>
                  <TextArea name="descriptionEn" rows={5} defaultValue={descriptionEn} lang="en" />
                </Field>
                <Field label={t("Entrance criteria")} hint={t("Optional")}>
                  <TextArea
                    name="entranceCriteriaEn"
                    rows={3}
                    defaultValue={entranceCriteriaEn ?? ""}
                    lang="en"
                  />
                </Field>
              </div>
            ),
          },
        ]}
      />
      <div className={styles.inlineColumns}>
        <Field label={t("Legal form")}>
          <Select
            name="organizationLegalForm"
            defaultValue={organization.organizationLegalForm ?? ""}
          >
            {organizationLegalForms.map((legalForm) => (
              <option key={legalForm} value={legalForm}>
                {t(organizationLegalFormLabels[legalForm])}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("Entity type")}>
          <Select name="organizationType" defaultValue={organization.organizationType ?? ""}>
            <option value="">{t("Regular organization")}</option>
            {organizationTypes.map((organizationType) => (
              <option key={organizationType} value={organizationType}>
                {t(organizationTypeLabels[organizationType])}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className={styles.inlineColumns}>
        <Field label={t("Category")}>
          <Select name="categories" defaultValue={organization.primaryCategory}>
            {categories.map((category) => (
              <option key={category.key} value={category.key}>
                {t(category.label)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("Additional categories")} hint={t("Optional")}>
          <TextInput name="categoriesAdditional" defaultValue={additionalCategories} />
        </Field>
      </div>
    </InlineEditSection>
  );
}
