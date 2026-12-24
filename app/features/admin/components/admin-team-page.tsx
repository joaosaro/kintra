import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";

import * as styles from "./admin-users-page.css";

import type { SupportedLocale } from "~/lib/i18n";
import type { TeamJoinInterest, TeamJoinRequest, TeamJoinStatus } from "~/lib/team/team-join";
import type en from "~/locales/en";

type AdminTeamPageProps = {
  feedback: { tone: "error" | "success"; message: string } | null;
  joinRequests: TeamJoinRequest[];
  locale: SupportedLocale;
};

function formatDate(locale: SupportedLocale, value: string) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function interestTranslationKey(interest: TeamJoinInterest): keyof typeof en {
  if (interest === "developers") {
    return "Developers";
  }

  if (interest === "ux_design") {
    return "UX design";
  }

  if (interest === "product") {
    return "Product manager";
  }

  if (interest === "social_media") {
    return "Social media";
  }

  return "Curators";
}

function statusTranslationKey(status: TeamJoinStatus): keyof typeof en {
  if (status === "contacted") {
    return "Contacted";
  }

  if (status === "closed") {
    return "Closed";
  }

  return "New";
}

export function AdminTeamPage({ feedback, joinRequests, locale }: AdminTeamPageProps) {
  const { t } = useTranslation();

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t("Administration")}</p>
          <h1 className={styles.title}>{t("Team requests")}</h1>
          <p className={styles.description}>
            {t("Review people who asked to collaborate on Kintrae and track follow-up status.")}
          </p>
        </header>

        {feedback ? (
          <div className={styles.alerts}>
            <Alert tone={feedback.tone}>{feedback.message}</Alert>
          </div>
        ) : null}

        <section className={styles.card}>
          <header className={styles.cardHeader}>
            <div className={styles.cardTitleGroup}>
              <p className={styles.cardEyebrow}>{t("Open project")}</p>
              <h2 className={styles.cardTitle}>{t("Join the team")}</h2>
              <p className={styles.cardDescription}>
                {t("There are no single fixed roles; every request is open to conversation.")}
              </p>
            </div>
          </header>

          {joinRequests.length === 0 ? (
            <p className={styles.emptyState}>{t("No team requests yet.")}</p>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.tableHeader} scope="col">
                      {t("Person")}
                    </th>
                    <th className={styles.tableHeader} scope="col">
                      {t("Collaboration areas")}
                    </th>
                    <th className={styles.tableHeader} scope="col">
                      {t("Note")}
                    </th>
                    <th className={styles.tableHeader} scope="col">
                      {t("Status")}
                    </th>
                    <th className={styles.tableHeader} scope="col">
                      {t("Action")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {joinRequests.map((request) => (
                    <tr key={request.id}>
                      <td className={styles.tableCell}>
                        <div className={styles.userCell}>
                          <span className={styles.primaryText} data-replay="mask">
                            {request.displayName}
                          </span>
                          <span className={styles.secondaryText} data-replay="mask">
                            {request.email}
                          </span>
                          <span className={styles.secondaryText}>
                            {formatDate(locale, request.createdAt)}
                          </span>
                        </div>
                      </td>
                      <td className={styles.tableCell}>
                        <div className={styles.userCell}>
                          {request.interests.length > 0 ? (
                            request.interests.map((interest) => (
                              <span className={styles.roleBadge} key={interest}>
                                {t(interestTranslationKey(interest))}
                              </span>
                            ))
                          ) : (
                            <span className={styles.secondaryText}>{t("Open to discussion")}</span>
                          )}
                        </div>
                      </td>
                      <td className={styles.tableCell}>
                        <span className={styles.secondaryText} data-replay="mask">
                          {request.message || t("No note added.")}
                        </span>
                      </td>
                      <td className={styles.tableCell}>
                        <span className={styles.roleBadge}>
                          {t(statusTranslationKey(request.status))}
                        </span>
                      </td>
                      <td className={styles.tableCell}>
                        <div className={styles.rowActions}>
                          {request.status !== "contacted" ? (
                            <Form className={styles.rowForm} method="post">
                              <input name="requestId" type="hidden" value={request.id} />
                              <input name="status" type="hidden" value="contacted" />
                              <Button type="submit" variant="secondary">
                                {t("Mark contacted")}
                              </Button>
                            </Form>
                          ) : null}
                          {request.status !== "closed" ? (
                            <Form className={styles.rowForm} method="post">
                              <input name="requestId" type="hidden" value={request.id} />
                              <input name="status" type="hidden" value="closed" />
                              <Button type="submit" variant="quiet">
                                {t("Close request")}
                              </Button>
                            </Form>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
