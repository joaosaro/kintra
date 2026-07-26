import { useTranslation } from "react-i18next";
import { Form, Link } from "react-router";

import { Alert } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { SiteHeader } from "~/components/ui/site-header";
import { appRoles } from "~/lib/auth/user";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./admin-users-page.css";

import type {
  AdminDirectoryRoleFilter,
  AdminDirectoryUser,
  AdminRoleAuditEntry,
} from "~/lib/admin/types";
import type { SupportedLocale } from "~/lib/i18n";
import type en from "~/locales/en";

type FeedbackTone = "error" | "success";

type AdminUsersPageProps = {
  auditEntries: AdminRoleAuditEntry[];
  currentUserId: string;
  directoryUsers: AdminDirectoryUser[];
  feedback: { tone: FeedbackTone; message: string } | null;
  filters: { query: string; role: AdminDirectoryRoleFilter };
  locale: SupportedLocale;
};

function roleTranslationKey(role: AdminDirectoryRoleFilter): keyof typeof en {
  if (role === "all") {
    return "All roles";
  }

  if (role === "admin") {
    return "Admin";
  }

  if (role === "curator") {
    return "Curator";
  }

  return "Member";
}

function formatDate(locale: SupportedLocale, value: string | null, includeTime = false) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    ...(includeTime ? { timeStyle: "short" as const } : {}),
  }).format(new Date(value));
}

export function AdminUsersPage({
  auditEntries,
  currentUserId,
  directoryUsers,
  feedback,
  filters,
  locale,
}: AdminUsersPageProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const hasActiveFilters = filters.query.length > 0 || filters.role !== "all";

  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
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

        <div className={styles.layout}>
          <section className={styles.card}>
            <header className={styles.cardHeader}>
              <div className={styles.cardTitleGroup}>
                <p className={styles.cardEyebrow}>{t("Directory")}</p>
                <h2 className={styles.cardTitle}>{t("Registered users")}</h2>
                <p className={styles.cardDescription}>
                  {t("Admin accounts remain visible but cannot be edited here.")}
                </p>
              </div>
            </header>

            <div className={styles.directoryMeta}>
              <span>{t("Showing {{count}} users", { count: directoryUsers.length })}</span>
              {hasActiveFilters ? (
                <span>
                  {t("Filter")}: {t(roleTranslationKey(filters.role))}
                </span>
              ) : null}
            </div>

            <Form className={styles.filterForm} method="get">
              <h3 className={styles.filterTitle}>{t("Filter users")}</h3>

              <label className={styles.field}>
                <span className={styles.fieldLabel}>{t("Search")}</span>
                <input
                  className={styles.input}
                  defaultValue={filters.query}
                  name="q"
                  placeholder={t("Search by name or email")}
                  type="search"
                />
              </label>

              <label className={styles.field}>
                <span className={styles.fieldLabel}>{t("Role filter")}</span>
                <select className={styles.select} defaultValue={filters.role} name="role">
                  <option value="all">{t("All roles")}</option>
                  {appRoles.map((role) => (
                    <option key={role} value={role}>
                      {t(roleTranslationKey(role))}
                    </option>
                  ))}
                </select>
              </label>

              <div className={styles.filterActions}>
                <Button type="submit" variant="primary">
                  {t("Apply filters")}
                </Button>
                {hasActiveFilters ? (
                  <Link className={styles.clearFilters} to={localizedPath("/admin/users")}>
                    {t("Clear filters")}
                  </Link>
                ) : null}
              </div>
            </Form>

            {directoryUsers.length === 0 ? (
              <p className={styles.emptyState}>
                {t(
                  hasActiveFilters ? "No users match these filters." : "No registered users found.",
                )}
              </p>
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th className={styles.tableHeader} scope="col">
                        {t("User")}
                      </th>
                      <th className={styles.tableHeader} scope="col">
                        {t("Role")}
                      </th>
                      <th className={styles.tableHeader} scope="col">
                        {t("Joined")}
                      </th>
                      <th className={styles.tableHeader} scope="col">
                        {t("Last role change")}
                      </th>
                      <th className={styles.tableHeader} scope="col">
                        {t("Action")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {directoryUsers.map((user) => {
                      const nextRole = user.role === "member" ? "curator" : "member";
                      const isAdmin = user.role === "admin";
                      const isCurrentUser = user.userId === currentUserId;

                      return (
                        <tr key={user.userId}>
                          <td className={styles.tableCell}>
                            <div className={styles.userCell}>
                              <span className={styles.primaryText}>{user.displayName}</span>
                              <span className={styles.secondaryText}>{user.email}</span>
                            </div>
                          </td>
                          <td className={styles.tableCell}>
                            <span className={styles.roleBadge}>
                              {t(roleTranslationKey(user.role))}
                            </span>
                          </td>
                          <td className={styles.tableCell}>
                            <span className={styles.secondaryText}>
                              {formatDate(locale, user.createdAt)}
                            </span>
                          </td>
                          <td className={styles.tableCell}>
                            <span className={styles.secondaryText}>
                              {formatDate(locale, user.lastRoleChangedAt, true)}
                            </span>
                          </td>
                          <td className={styles.tableCell}>
                            <div className={styles.rowActions}>
                              {isAdmin ? (
                                <p className={styles.disabledNote}>
                                  {t("Admin accounts cannot be edited")}
                                </p>
                              ) : (
                                <Form className={styles.rowForm} method="post">
                                  <input name="intent" type="hidden" value="change-role" />
                                  <input name="targetUserId" type="hidden" value={user.userId} />
                                  <input name="nextRole" type="hidden" value={nextRole} />
                                  <input name="q" type="hidden" value={filters.query} />
                                  <input name="role" type="hidden" value={filters.role} />
                                  <Button type="submit" variant="secondary">
                                    {nextRole === "curator"
                                      ? t("Promote to curator")
                                      : t("Demote to member")}
                                  </Button>
                                </Form>
                              )}
                              {isCurrentUser ? (
                                <p className={styles.disabledNote}>
                                  {t("You cannot delete your own account here.")}
                                </p>
                              ) : (
                                <Form
                                  className={styles.rowForm}
                                  method="post"
                                  onSubmit={(event) => {
                                    if (
                                      !window.confirm(t("Delete this user? This cannot be undone."))
                                    ) {
                                      event.preventDefault();
                                    }
                                  }}
                                >
                                  <input name="intent" type="hidden" value="delete-user" />
                                  <input name="targetUserId" type="hidden" value={user.userId} />
                                  <input name="q" type="hidden" value={filters.query} />
                                  <input name="role" type="hidden" value={filters.role} />
                                  <Button type="submit" variant="danger">
                                    {t("Delete user")}
                                  </Button>
                                </Form>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <aside className={styles.sidebar}>
            <section className={styles.card}>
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
                        <strong>{entry.changedByDisplayName}</strong> {t("changed")}{" "}
                        <strong>{entry.targetDisplayName}</strong> {t("from")}{" "}
                        <span className={styles.code}>
                          {t(roleTranslationKey(entry.previousRole))}
                        </span>{" "}
                        {t("to")}{" "}
                        <span className={styles.code}>{t(roleTranslationKey(entry.newRole))}</span>
                      </p>
                      <p className={styles.auditMeta}>
                        {entry.targetEmail}
                        <br />
                        {formatDate(locale, entry.createdAt, true)}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
