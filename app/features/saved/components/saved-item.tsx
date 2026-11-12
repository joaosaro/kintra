import { useTranslation } from "react-i18next";
import { Link, useFetcher } from "react-router";

import { Icon } from "~/components/icons";
import { Button } from "~/components/ui/button";
import { useCategories } from "~/lib/categories/use-categories";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./saved-page.css";

import type { OrganizationSummary } from "~/lib/organizations/types";

export type SavedOrganization = OrganizationSummary & { savedAt: string };

export function SavedItem({ org }: { org: SavedOrganization }) {
  const { t } = useTranslation();
  const categories = useCategories();
  const localizedPath = useLocalizedPath();
  const fetcher = useFetcher();

  return (
    <div className={styles.item}>
      <Link to={localizedPath(`/organizations/${org.slug}`)} className={styles.itemLink}>
        <p className={styles.itemCategory}>
          {categories.label(org.categories[0] ?? org.primaryCategory)}
        </p>
        <h2 className={styles.itemName}>{org.name}</h2>
        <p className={styles.itemMeta}>
          {[org.neighborhood, org.city].filter(Boolean).join(", ")}
          {org.description ? ` — ${org.description}` : null}
        </p>
      </Link>
      <fetcher.Form
        method="post"
        action={localizedPath(`/organizations/${org.slug}`)}
        className={styles.unsaveForm}
      >
        <input type="hidden" name="intent" value="unsave" />
        <Button type="submit" aria-label={t("Remove from saved")}>
          <Icon name="bookmark" />
          {t("Saved")}
        </Button>
      </fetcher.Form>
    </div>
  );
}
