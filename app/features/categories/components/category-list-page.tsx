import { useTranslation } from "react-i18next";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { ButtonLink } from "~/components/ui/button";
import * as pageStyles from "~/features/review/components/review-queue.css";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./categories.css";
import { CategoryListRow } from "./category-list-row";

import type { CategoryListRow as CategoryListRowData } from "~/lib/categories/manage.server";

export type CategoryListPageProps = {
  categories: CategoryListRowData[];
  notice: { deleted: string | null; moved: number; saved: string | null };
};

export function CategoryListPage({ categories, notice }: CategoryListPageProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <div className={pageStyles.page}>
      <SiteHeader />
      <main className={pageStyles.main}>
        <header className={pageStyles.header}>
          <div>
            <p className={pageStyles.eyebrow}>{t("Curator")}</p>
            <h1>{t("Categories")}</h1>
          </div>
          <div className={styles.headerActions}>
            <ButtonLink to={localizedPath("/review/categories/new")} variant="primary">
              {t("Add category")}
            </ButtonLink>
          </div>
        </header>

        <p className={styles.intro}>
          {t(
            "Categories group communities and ideas on the map, in filters and in forms. The order here is the order people see.",
          )}
        </p>

        {notice.saved ? (
          <Alert className={styles.notice} tone="success">
            {t("Category saved.")}
          </Alert>
        ) : null}
        {notice.deleted ? (
          <Alert className={styles.notice} tone="success">
            {t("Category deleted. {{count}} communities and ideas moved to the replacement.", {
              count: notice.moved,
            })}
          </Alert>
        ) : null}

        <ul className={styles.list}>
          {categories.map((category, index) => (
            <CategoryListRow
              category={category}
              isFirst={index === 0}
              isLast={index === categories.length - 1}
              key={category.key}
            />
          ))}
        </ul>
      </main>
    </div>
  );
}
