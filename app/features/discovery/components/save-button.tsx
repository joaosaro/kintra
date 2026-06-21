import { useTranslation } from "react-i18next";
import { useFetcher, useLocation } from "react-router";

import { Icon } from "~/components/icons";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./results-panel.css";

export function SaveButton({
  slug,
  name,
  isSaved,
  isAuthenticated,
}: {
  slug: string;
  name: string;
  isSaved: boolean;
  isAuthenticated: boolean;
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const location = useLocation();
  const saveFetcher = useFetcher<{ isSaved: boolean }>();
  const optimisticSaved = saveFetcher.data?.isSaved ?? isSaved;

  if (!isAuthenticated) {
    return (
      <a
        href={`${localizedPath("/login")}?next=${encodeURIComponent(location.pathname)}`}
        className={styles.save}
        aria-label={`${t("Save")} ${name}`}
      >
        <Icon name="bookmark" />
      </a>
    );
  }

  return (
    <saveFetcher.Form
      method="post"
      action={localizedPath(`/organizations/${slug}`)}
      style={{ display: "contents" }}
    >
      <input type="hidden" name="intent" value={optimisticSaved ? "unsave" : "save"} />
      <button
        type="submit"
        className={`${styles.save} ${optimisticSaved ? styles.saveActive : ""}`}
        aria-label={`${t("Save")} ${name}`}
      >
        <Icon name="bookmark" />
      </button>
    </saveFetcher.Form>
  );
}
