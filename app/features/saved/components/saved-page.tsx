import { useTranslation } from "react-i18next";
import { useFetcher, Link } from "react-router";

import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/ui/site-header";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./saved-page.css";

import type { OrganizationSummary } from "~/lib/organizations/types";

type SavedOrganization = OrganizationSummary & { savedAt: string };

function SavedItem({ org }: { org: SavedOrganization }) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const fetcher = useFetcher();

  return (
    <div className={styles.item}>
      <Link
        to={localizedPath(`/organizations/${org.slug}`)}
        className={styles.itemLink}
      >
        <p className={styles.itemCategory}>
          {org.categories[0] ?? org.primaryCategory}
        </p>
        <h2 className={styles.itemName}>{org.name}</h2>
        <p className={styles.itemMeta}>
          {org.neighborhood}, {org.city}
          {org.shortDescription && ` — ${org.shortDescription}`}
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

export function SavedPage({
  organizations,
}: {
  organizations: SavedOrganization[];
}) {
  const { t } = useTranslation();

  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <p className={styles.eyebrow}>{t("Your saved organizations")}</p>
        <h1 className={styles.title}>{t("Saved")}</h1>
        {organizations.length === 0 ? (
          <p className={styles.empty}>
            {t("No saved organizations yet.")}
          </p>
        ) : (
          <ul className={styles.list} role="list">
            {organizations.map((org) => (
              <li key={org.slug}>
                <SavedItem org={org} />
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
