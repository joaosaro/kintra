import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Form, useNavigation } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Button, ButtonLink } from "~/components/ui/button";
import { CategoryMark } from "~/components/ui/category-mark";
import { Field, TextInput } from "~/components/ui/field";
import * as pageStyles from "~/features/review/components/review-queue.css";
import {
  categoryPalettes,
  fallbackCategoryIcon,
  fallbackCategoryPalette,
  isCategoryIcon,
  isCategoryPalette,
} from "~/lib/categories/presets";
import { categoryNameMaxLength, suggestCategoryKey } from "~/lib/categories/validation";
import { useLocale, useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./categories.css";
import { categoryFormErrorMessage } from "./category-form-errors";
import { CategoryIconPicker } from "./category-icon-picker";
import { CategoryPalettePicker } from "./category-palette-picker";

import type { CategoryKey } from "~/lib/categories/types";
import type { CategoryFormErrors, CategoryFormValues } from "~/lib/categories/validation";

export type CategoryFormPageProps = {
  /** Set when editing; the key cannot change after creation. */
  editingKey?: CategoryKey;
  errors?: CategoryFormErrors;
  formError?: string;
  values?: CategoryFormValues;
};

const emptyValues: CategoryFormValues = { icon: "", key: "", nameEn: "", namePt: "", palette: "" };

export function CategoryFormPage({
  editingKey,
  errors = {},
  formError,
  values = emptyValues,
}: CategoryFormPageProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const localizedPath = useLocalizedPath();
  const isSubmitting = useNavigation().state === "submitting";
  const [namePt, setNamePt] = useState(values.namePt);
  const [nameEn, setNameEn] = useState(values.nameEn);
  const [key, setKey] = useState(values.key);
  const [keyEdited, setKeyEdited] = useState(Boolean(values.key));
  const [icon, setIcon] = useState(values.icon);
  const [palette, setPalette] = useState(values.palette);
  const previewPalette = isCategoryPalette(palette) ? palette : fallbackCategoryPalette;
  const previewIcon = isCategoryIcon(icon) ? icon : fallbackCategoryIcon;
  const previewName = (locale === "pt" ? namePt : nameEn) || t("Category name");
  const error = (field: keyof CategoryFormValues) =>
    categoryFormErrorMessage(field, errors[field], t);

  return (
    <div className={pageStyles.page}>
      <SiteHeader />
      <main className={pageStyles.main}>
        <header className={pageStyles.header}>
          <div>
            <p className={pageStyles.eyebrow}>{t("Curator")}</p>
            <h1>{editingKey ? t("Edit category") : t("Add category")}</h1>
          </div>
        </header>

        <Form method="post" className={styles.form}>
          <div className={styles.nameFields}>
            <Field error={error("namePt")} label={t("Name in Portuguese")} required>
              <TextInput
                maxLength={categoryNameMaxLength}
                name="namePt"
                onChange={(event) => setNamePt(event.target.value)}
                required
                value={namePt}
              />
            </Field>
            <Field error={error("nameEn")} label={t("Name in English")} required>
              <TextInput
                maxLength={categoryNameMaxLength}
                name="nameEn"
                onChange={(event) => {
                  setNameEn(event.target.value);

                  if (!editingKey && !keyEdited) {
                    setKey(suggestCategoryKey(event.target.value));
                  }
                }}
                required
                value={nameEn}
              />
            </Field>
          </div>

          {editingKey ? (
            <Field hint={t("The key can't change once created.")} label={t("Key")}>
              <TextInput disabled readOnly value={editingKey} />
            </Field>
          ) : (
            <Field
              error={error("key")}
              hint={t(
                "Stored on every community and idea in this category. It can't change later.",
              )}
              label={t("Key")}
              required
            >
              <TextInput
                autoCapitalize="off"
                maxLength={40}
                name="key"
                onChange={(event) => {
                  setKey(event.target.value);
                  setKeyEdited(true);
                }}
                pattern="[a-z][a-z0-9\-]{1,39}"
                required
                spellCheck={false}
                value={key}
              />
            </Field>
          )}

          <CategoryIconPicker
            error={error("icon")}
            onChange={setIcon}
            palette={previewPalette}
            selected={icon}
          />
          <CategoryPalettePicker
            error={error("palette")}
            onChange={setPalette}
            selected={palette}
          />

          <div className={styles.preview} aria-live="polite">
            <CategoryMark category={{ ...categoryPalettes[previewPalette], icon: previewIcon }} />
            <span
              className={styles.previewLabel}
              style={{ color: categoryPalettes[previewPalette].text }}
            >
              {previewName}
            </span>
          </div>

          {formError ? <Alert tone="error">{formError}</Alert> : null}

          <div className={styles.actions}>
            <Button loading={isSubmitting} type="submit" variant="primary">
              {editingKey ? t("Save category") : t("Add category")}
            </Button>
            <ButtonLink to={localizedPath("/review/categories")} variant="secondary">
              {t("Cancel")}
            </ButtonLink>
          </div>
        </Form>
      </main>
    </div>
  );
}
