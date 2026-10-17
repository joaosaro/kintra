import { useTranslation } from "react-i18next";
import { Form, useFetcher, useLocation } from "react-router";

import { Icon } from "~/components/icons";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./save-button.css";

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
    // A GET form rather than a link, so every card doesn't add a crawlable,
    // anchor-less link to the (robots-disallowed) login page.
    return (
      <Form method="get" action={localizedPath("/login")} style={{ display: "contents" }}>
        <input type="hidden" name="next" value={location.pathname} />
        <button type="submit" aria-label={`${t("Save")} ${name}`} className={styles.save}>
          <Icon name="bookmark" />
        </button>
      </Form>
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
        aria-label={`${t("Save")} ${name}`}
        aria-pressed={optimisticSaved}
        className={`${styles.save} ${optimisticSaved ? styles.saveActive : ""}`}
      >
        <Icon name="bookmark" />
      </button>
    </saveFetcher.Form>
  );
}
