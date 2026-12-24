import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { Button, ButtonLink } from "~/components/ui/button";
import { appRoles } from "~/lib/auth/user";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./admin-users-page.css";
import { formatDate, roleTranslationKey } from "./admin-users-page.helpers";

import type { AdminDirectoryRoleFilter, AdminDirectoryUser } from "~/lib/admin/types";
import type { SupportedLocale } from "~/lib/i18n";

type AdminUsersDirectoryTabProps = {
  currentUserId: string;
  filters: { query: string; role: AdminDirectoryRoleFilter };
  hasActiveFilters: boolean;
  locale: SupportedLocale;
  users: AdminDirectoryUser[];
};

export function AdminUsersDirectoryTab({
  currentUserId,
  filters,
  hasActiveFilters,
  locale,
  users,
}: AdminUsersDirectoryTabProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <section className={styles.tabSection}>
      <header className={styles.cardHeader}>
        <div className={styles.cardTitleGroup}>
          <p className={styles.cardEyebrow}>{t("Directory")}</p>
          <h2 className={styles.cardTitle}>{t("Registered users")}</h2>
          <p className={styles.cardDescription}>{t("Only admins can manage user roles.")}</p>
        </div>
      </header>

      <div className={styles.directoryMeta}>
        <span>{t("Showing {{count}} users", { count: users.length })}</span>
        {hasActiveFilters ? (
          <span>
            {t("Filter")}: {t(roleTranslationKey(filters.role))}
          </span>
        ) : null}
      </div>

      <Form className={styles.filterForm} method="get">
        <input name="tab" type="hidden" value="users" />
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
            <ButtonLink to={localizedPath("/admin/users")} variant="secondary">
              {t("Clear filters")}
            </ButtonLink>
          ) : null}
        </div>
      </Form>

      {users.length === 0 ? (
        <p className={styles.emptyState}>
          {t(hasActiveFilters ? "No users match these filters." : "No registered users found.")}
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
              {users.map((user) => {
                const isCurrentUser = user.userId === currentUserId;

                return (
                  <tr key={user.userId}>
                    <td className={styles.tableCell}>
                      <div className={styles.userCell} data-replay="mask">
                        <span className={styles.primaryText}>{user.displayName}</span>
                        <span className={styles.secondaryText}>{user.email}</span>
                      </div>
                    </td>
                    <td className={styles.tableCell}>
                      <span className={styles.roleBadge}>{t(roleTranslationKey(user.role))}</span>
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
                        {isCurrentUser ? (
                          <p className={styles.disabledNote}>
                            {t("You cannot change your own role here.")}
                          </p>
                        ) : (
                          <Form className={styles.rowForm} method="post">
                            <input name="intent" type="hidden" value="change-role" />
                            <input name="targetUserId" type="hidden" value={user.userId} />
                            <input name="q" type="hidden" value={filters.query} />
                            <input name="role" type="hidden" value={filters.role} />
                            <label className={styles.compactField}>
                              <span className={styles.visuallyHidden} data-replay="mask">
                                {t("New role for {{name}}", { name: user.displayName })}
                              </span>
                              <select
                                data-replay="mask"
                                aria-label={t("New role for {{name}}", { name: user.displayName })}
                                className={styles.compactSelect}
                                defaultValue={user.role}
                                name="nextRole"
                              >
                                {appRoles.map((role) => (
                                  <option key={role} value={role}>
                                    {t(roleTranslationKey(role))}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <Button type="submit" variant="secondary">
                              {t("Update role")}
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
                              if (!window.confirm(t("Delete this user? This cannot be undone."))) {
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
  );
}
