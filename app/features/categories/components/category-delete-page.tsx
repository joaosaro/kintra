import { useTranslation } from "react-i18next";
import { Form, useNavigation } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Button, ButtonLink } from "~/components/ui/button";
import { Field, Select } from "~/components/ui/field";
import * as pageStyles from "~/features/review/components/review-queue.css";
import { useLocale, useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./categories.css";

import type { CategoryListRow } from "~/lib/categories/manage.server";

export type CategoryDeletePageProps = {
  category: CategoryListRow;
  error?: string;
  replacements: CategoryListRow[];
};

export function CategoryDeletePage({ category, error, replacements }: CategoryDeletePageProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const localizedPath = useLocalizedPath();
  const isSubmitting = useNavigation().state === "submitting";
  const name = category.names[locale];
  const { ideas, organizations } = category.usage;

  return (
    <div className={pageStyles.page}>
      <SiteHeader />
      <main className={pageStyles.main}>
        <header className={pageStyles.header}>
          <div>
            <p className={pageStyles.eyebrow}>{t("Curator")}</p>
            <h1>{t("Delete {{name}}", { name })}</h1>
          </div>
        </header>

        <Form method="post" className={styles.form}>
          <div className={styles.explanation}>
            <p>
              {t("{{organizations}} communities and {{ideas}} ideas use this category.", {
                ideas,
                organizations,
              })}
            </p>
            <p>
              {t(
                "They all move to the category you choose below, as their main or extra category. This can't be undone.",
              )}
            </p>
          </div>

          <Field label={t("Move them to")} required>
            <Select defaultValue="" name="replacement" required>
              <option disabled value="">
                {t("Choose a category")}
              </option>
              {replacements.map((replacement) => (
                <option key={replacement.key} value={replacement.key}>
                  {replacement.names[locale]}
                </option>
              ))}
            </Select>
          </Field>

          <label className={styles.confirm}>
            <input name="confirm" required type="checkbox" value="yes" />
            {t("I understand {{name}} will be deleted.", { name })}
          </label>

          {error ? <Alert tone="error">{error}</Alert> : null}

          <div className={styles.actions}>
            <Button loading={isSubmitting} type="submit" variant="danger">
              {t("Delete category")}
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
