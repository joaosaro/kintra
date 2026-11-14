import { useTranslation } from "react-i18next";

import * as styles from "./ideas-list.css";

export type IdeasSort = "joined" | "recent";

type Props = {
  onSortChange: (sort: IdeasSort) => void;
  sort: IdeasSort;
};

export function IdeasSortControl({ onSortChange, sort }: Props) {
  const { t } = useTranslation();

  return (
    <label className={styles.sort}>
      {t("Sort by")}
      <select
        className={styles.sortSelect}
        onChange={(event) => onSortChange(event.target.value === "recent" ? "recent" : "joined")}
        value={sort}
      >
        <option value="joined">{t("Most joined")}</option>
        <option value="recent">{t("Recently active")}</option>
      </select>
    </label>
  );
}
