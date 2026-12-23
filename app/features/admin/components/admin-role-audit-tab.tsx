import { useTranslation } from "react-i18next";

import * as styles from "./admin-users-page.css";
import { formatDate, roleTranslationKey } from "./admin-users-page.helpers";

import type { AdminRoleAuditEntry } from "~/lib/admin/types";
import type { SupportedLocale } from "~/lib/i18n";

type AdminRoleAuditTabProps = {
  auditEntries: AdminRoleAuditEntry[];
  locale: SupportedLocale;
};

export function AdminRoleAuditTab({ auditEntries, locale }: AdminRoleAuditTabProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.tabSection}>
      <header className={styles.cardHeader}>
        <div className={styles.cardTitleGroup}>
          <p className={styles.cardEyebrow}>{t("Audit")}</p>
          <h2 className={styles.cardTitle}>{t("Recent role changes")}</h2>
          <p className={styles.cardDescription}>
            {t("Every successful role update is recorded with the actor and timestamp.")}
          </p>
        </div>
      </header>

      {auditEntries.length === 0 ? (
        <p className={styles.emptyState}>{t("No role changes yet.")}</p>
      ) : (
        <div className={styles.auditList}>
          {auditEntries.map((entry) => (
            <article className={styles.auditItem} key={entry.id}>
              <p className={styles.auditHeadline}>
                <strong data-replay="mask">{entry.changedByDisplayName}</strong> {t("changed")}{" "}
                <strong data-replay="mask">{entry.targetDisplayName}</strong> {t("from")}{" "}
                <span className={styles.code}>{t(roleTranslationKey(entry.previousRole))}</span>{" "}
                {t("to")}{" "}
                <span className={styles.code}>{t(roleTranslationKey(entry.newRole))}</span>
              </p>
              <p className={styles.auditMeta}>
                <span data-replay="mask">{entry.targetEmail}</span>
                <br />
                {formatDate(locale, entry.createdAt, true)}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
