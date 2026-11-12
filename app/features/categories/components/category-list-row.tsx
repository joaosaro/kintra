import { useTranslation } from "react-i18next";
import { useFetcher } from "react-router";

import { ButtonLink, IconButton } from "~/components/ui/button";
import { CategoryMark } from "~/components/ui/category-mark";
import { fallbackCategoryKey } from "~/lib/categories/catalog";
import { categoryPalettes } from "~/lib/categories/presets";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./categories.css";

import type { CategoryListRow as CategoryListRowData } from "~/lib/categories/manage.server";

export type CategoryListRowProps = {
  category: CategoryListRowData;
  isFirst: boolean;
  isLast: boolean;
};

export function CategoryListRow({ category, isFirst, isLast }: CategoryListRowProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const fetcher = useFetcher();
  const isMoving = fetcher.state !== "idle";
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
        <fetcher.Form method="post" className={styles.reorderForm}>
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
        </fetcher.Form>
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
