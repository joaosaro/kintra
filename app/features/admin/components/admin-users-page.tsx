import { useTranslation } from "react-i18next";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Tabs } from "~/components/ui/tabs";

import { AdminRoleAuditTab } from "./admin-role-audit-tab";
import { AdminUsersDirectoryTab } from "./admin-users-directory-tab";
import * as styles from "./admin-users-page.css";

import type {
  AdminDirectoryRoleFilter,
  AdminDirectoryUser,
  AdminRoleAuditEntry,
} from "~/lib/admin/types";
import type { SupportedLocale } from "~/lib/i18n";

type FeedbackTone = "error" | "success";

type AdminUsersPageProps = {
  auditEntries: AdminRoleAuditEntry[];
  currentUserId: string;
  directoryUsers: AdminDirectoryUser[];
  feedback: { tone: FeedbackTone; message: string } | null;
  filters: { query: string; role: AdminDirectoryRoleFilter };
  locale: SupportedLocale;
};

export function AdminUsersPage({
  auditEntries,
  currentUserId,
  directoryUsers,
  feedback,
  filters,
  locale,
}: AdminUsersPageProps) {
  const { t } = useTranslation();
  const hasActiveFilters = filters.query.length > 0 || filters.role !== "all";

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t("Administration")}</p>
          <h1 className={styles.title}>{t("User administration")}</h1>
          <p className={styles.description}>
            {t(
              "Search registered users, adjust member and curator access, and keep a lightweight audit trail of role changes.",
            )}
          </p>
        </header>

        {feedback ? (
          <div className={styles.alerts}>
            <Alert tone={feedback.tone}>{feedback.message}</Alert>
          </div>
        ) : null}

        <section className={styles.card}>
          <Tabs
            className={styles.tabs}
            defaultValue="users"
            label={t("User administration sections")}
            tabs={[
              {
                id: "users",
                label: t("Registered users"),
                content: (
                  <AdminUsersDirectoryTab
                    currentUserId={currentUserId}
                    filters={filters}
                    hasActiveFilters={hasActiveFilters}
                    locale={locale}
                    users={directoryUsers}
                  />
                ),
              },
              {
                id: "audit",
                label: t("Audit"),
                content: <AdminRoleAuditTab auditEntries={auditEntries} locale={locale} />,
              },
            ]}
          />
        </section>
      </main>
    </div>
  );
}
