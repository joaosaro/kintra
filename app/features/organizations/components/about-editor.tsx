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
  const hasLocalizedShortDescription = Boolean(
    organization.shortDescriptionPt || organization.shortDescriptionEn,
  );
  const shortDescriptionSourceLocale = organization.shortDescriptionFallbackLocale ?? locale;
  const shortDescriptionPt =
    organization.shortDescriptionPt ||
    (!hasLocalizedShortDescription && shortDescriptionSourceLocale === "pt"
      ? organization.shortDescription
      : "");
  const shortDescriptionEn =
    organization.shortDescriptionEn ||
    (!hasLocalizedShortDescription && shortDescriptionSourceLocale === "en"
      ? organization.shortDescription
      : "");
  const localeHasContent =
    locale === "pt" ? Boolean(shortDescriptionPt) : Boolean(shortDescriptionEn);
  const otherLanguage: "en" | "pt" = locale === "pt" ? "en" : "pt";
  const otherLanguageHasContent =
    otherLanguage === "pt" ? Boolean(shortDescriptionPt) : Boolean(shortDescriptionEn);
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
        label={`${t("Short description")}: ${t("Language")}`}
        className={styles.shortDescriptionTabs}
        defaultValue={defaultLanguage}
        keepMounted
        size="small"
        tabs={[
          {
            id: "pt",
            label: "Português",
            content: (
              <Field
                label={t("Short description")}
                hint={t("The language selection applies only to this field.")}
              >
                <TextArea
                  name="shortDescriptionPt"
                  rows={3}
                  defaultValue={shortDescriptionPt}
                  lang="pt"
                />
              </Field>
            ),
          },
          {
            id: "en",
            label: "English",
            content: (
              <Field
                label={t("Short description")}
                hint={t("The language selection applies only to this field.")}
              >
                <TextArea
                  name="shortDescriptionEn"
                  rows={3}
                  defaultValue={shortDescriptionEn}
                  lang="en"
                />
              </Field>
            ),
          },
        ]}
      />
      <Field label={t("Description")}>
        <TextArea name="description" rows={5} defaultValue={organization.description} />
      </Field>
      <Field label={t("Entrance criteria")} hint={t("Optional")}>
        <TextArea
          name="entranceCriteria"
          rows={3}
          defaultValue={organization.entranceCriteria ?? ""}
        />
      </Field>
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
