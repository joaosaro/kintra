import { useTranslation } from "react-i18next";

import { ButtonLink, IconButton } from "~/components/ui/button";
import { CategoryMark } from "~/components/ui/category-mark";
import { fallbackCategoryKey } from "~/lib/categories/catalog";
import { categoryPalettes } from "~/lib/categories/presets";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./categories.css";

import type { FetcherWithComponents } from "react-router";
import type {
  CategoryListRow as CategoryListRowData,
  handleCategoryListAction,
} from "~/lib/categories/manage.server";

/** The list page's reorder fetcher, typed by the action that answers it. */
export type CategoryReorderFetcher = FetcherWithComponents<
  Awaited<ReturnType<typeof handleCategoryListAction>>
>;

export type CategoryListRowProps = {
  category: CategoryListRowData;
  isFirst: boolean;
  isLast: boolean;
  /** Shared by every row, so only one move runs at a time and its outcome is list-wide. */
  reorder: CategoryReorderFetcher;
};

export function CategoryListRow({ category, isFirst, isLast, reorder }: CategoryListRowProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const isMoving = reorder.state !== "idle";
  const { ideas, organizations } = category.usage;

  return (
    <li className={styles.row}>
      <CategoryMark category={{ ...categoryPalettes[category.palette], icon: category.icon }} />
      <div className={styles.rowCopy}>
        <p className={styles.rowTitle}>
          {category.names.pt} · {category.names.en}
        </p>
        <p className={styles.rowMeta}>
          <code>{category.key}</code> ·{" "}
          {t("{{organizations}} communities, {{ideas}} ideas", { ideas, organizations })}
        </p>
      </div>
      <div className={styles.rowActions}>
        <reorder.Form method="post" className={styles.reorderForm}>
          <input type="hidden" name="key" value={category.key} />
          <IconButton
            aria-label={t("Move {{name}} up", { name: category.names.pt })}
            disabled={isFirst || isMoving}
            name="intent"
            size="sm"
            type="submit"
            value="move-up"
            variant="quiet"
          >
            ↑
          </IconButton>
          <IconButton
            aria-label={t("Move {{name}} down", { name: category.names.pt })}
            disabled={isLast || isMoving}
            name="intent"
            size="sm"
            type="submit"
            value="move-down"
            variant="quiet"
          >
            ↓
          </IconButton>
        </reorder.Form>
        <ButtonLink
          size="sm"
          to={localizedPath(`/review/categories/${category.key}/edit`)}
          variant="secondary"
        >
          {t("Edit")}
        </ButtonLink>
        {category.key === fallbackCategoryKey ? null : (
          <ButtonLink
            size="sm"
            to={localizedPath(`/review/categories/${category.key}/delete`)}
            variant="quiet"
          >
            {t("Delete")}
          </ButtonLink>
        )}
      </div>
    </li>
  );
}
