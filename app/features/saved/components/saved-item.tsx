import { useTranslation } from "react-i18next";
import { Link, useFetcher } from "react-router";

import { Icon } from "~/components/icons";
import { LanguageBadge } from "~/components/ui/language-badge";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./saved-page.css";

import type { OrganizationSummary } from "~/lib/organizations/types";

export type SavedOrganization = OrganizationSummary & { savedAt: string };

export function SavedItem({ org }: { org: SavedOrganization }) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const fetcher = useFetcher();

  return (
    <div className={styles.item}>
      <Link to={localizedPath(`/organizations/${org.slug}`)} className={styles.itemLink}>
        <p className={styles.itemCategory}>{org.categories[0] ?? org.primaryCategory}</p>
        <h2 className={styles.itemName}>
          {org.name} <LanguageBadge locale={org.nameFallbackLocale} />
        </h2>
        <p className={styles.itemMeta}>
          {org.neighborhood}, {org.city}
          {org.shortDescription ? ` — ${org.shortDescription} ` : null}
          <LanguageBadge locale={org.shortDescriptionFallbackLocale} />
        </p>
      </Link>
      <fetcher.Form
        method="post"
        action={localizedPath(`/organizations/${org.slug}`)}
        className={styles.unsaveForm}
      >
        <input type="hidden" name="intent" value="unsave" />
        <button type="submit" className={styles.unsaveBtn} aria-label={t("Remove from saved")}>
          <Icon name="bookmark" />
          {t("Saved")}
        </button>
      </fetcher.Form>
    </div>
  );
}
