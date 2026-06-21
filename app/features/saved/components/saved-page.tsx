import { useTranslation } from "react-i18next";

import { SiteHeader } from "~/components/ui/site-header";

import { SavedItem, type SavedOrganization } from "./saved-item";
import * as styles from "./saved-page.css";

export function SavedPage({ organizations }: { organizations: SavedOrganization[] }) {
  const { t } = useTranslation();

  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <p className={styles.eyebrow}>{t("Your saved organizations")}</p>
        <h1 className={styles.title}>{t("Saved")}</h1>
        {organizations.length === 0 ? (
          <p className={styles.empty}>{t("No saved organizations yet.")}</p>
        ) : (
          <ul className={styles.list}>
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
