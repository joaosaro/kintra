import { useTranslation } from "react-i18next";
import { Form, Link, useNavigation } from "react-router";

import { Alert } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./ownership-page.css";

import type { TFunction } from "i18next";
import type {
  OwnerAssignmentError,
  OwnerAssignmentResult,
  UnownedOrganization,
} from "~/lib/ownership/owner-assignment";

type UnownedOrganizationsSectionProps = {
  organizations: UnownedOrganization[];
  query: string;
  result: OwnerAssignmentResult | null;
  total: number;
};

function errorMessage(t: TFunction, error: OwnerAssignmentError) {
  switch (error) {
    case "account_not_found":
      return t("No Kintrae account uses that email. The person must sign in once first.");
    case "already_owned":
      return t("This organization already has a representative.");
    case "email_required":
      return t("Enter the email of the account that will manage the profile.");
    case "reason_required":
      return t("Add a reason for this change.");
    default:
      return t("Could not assign the representative. Please try again.");
  }
}

/** Lists approved organizations nobody owns so a curator can make an existing user their owner. */
export function UnownedOrganizationsSection({
  organizations,
  query,
  result,
  total,
}: UnownedOrganizationsSectionProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const navigation = useNavigation();
  const assigningId =
    navigation.formData?.get("intent") === "assign_owner"
      ? navigation.formData.get("organizationId")
      : null;

  return (
    <section aria-labelledby="unowned-organizations-title" className={styles.section}>
      <h2 id="unowned-organizations-title">{t("Unclaimed communities")}</h2>
      <p className={styles.muted}>
        {t(
          "Make an existing Kintrae user the representative of a community. They can edit its profile right away.",
        )}
      </p>
      <Form className={styles.searchForm} method="get" role="search">
        <input
          aria-label={t("Search unclaimed communities")}
          className={styles.input}
          defaultValue={query}
          name="q"
          placeholder={t("Search by name")}
          type="search"
        />
        <Button type="submit">{t("Search")}</Button>
      </Form>
      {result && !result.error && result.organizationName ? (
        <Alert tone="success">
          {t("{{name}} now has a representative.", { name: result.organizationName })}
        </Alert>
      ) : null}
      <p className={styles.muted}>
        {organizations.length < total
          ? t("Showing {{shown}} of {{total}}. Search to narrow the list.", {
              shown: organizations.length,
              total,
            })
          : t("Unclaimed communities: {{total}}", { total })}
      </p>
      {organizations.length === 0 ? (
        <p className={styles.muted}>
          {query
            ? t("No unclaimed community matches that name.")
            : t("Every community has a representative.")}
        </p>
      ) : (
        <div className={styles.list}>
          {organizations.map((organization) => {
            const rowError = result?.organizationId === organization.id ? result.error : undefined;
            const place = [organization.neighborhood, organization.city].filter(Boolean).join(", ");

            return (
              <article className={styles.card} key={organization.id}>
                <div className={styles.cardHeader}>
                  <div>
                    <h3 className={styles.cardTitle}>
                      <Link to={localizedPath(`/organizations/${organization.slug}`)}>
                        {organization.name}
                      </Link>
                    </h3>
                    {place ? <p className={styles.muted}>{place}</p> : null}
                  </div>
                </div>
                <details className={styles.disclosure} open={Boolean(rowError)}>
                  <summary className={styles.disclosureSummary}>
                    {t("Assign representative")}
                  </summary>
                  <Form className={styles.form} method="post">
                    <input name="intent" type="hidden" value="assign_owner" />
                    <input name="organizationId" type="hidden" value={organization.id} />
                    <label className={styles.field}>
                      <strong>{t("Representative's account email")}</strong>
                      <input
                        autoComplete="off"
                        className={styles.input}
                        name="ownerEmail"
                        required
                        type="email"
                      />
                      <span className={styles.muted}>
                        {t("The person must already have a Kintrae account.")}
                      </span>
                    </label>
                    <label className={styles.field}>
                      <strong>{t("Reason")}</strong>
                      <textarea className={styles.textarea} name="ownerReason" required />
                      <span className={styles.muted}>
                        {t("Kept in the profile history. Not sent to the new representative.")}
                      </span>
                    </label>
                    {rowError ? <Alert tone="error">{errorMessage(t, rowError)}</Alert> : null}
                    <div className={styles.actions}>
                      <Button
                        loading={assigningId === organization.id}
                        type="submit"
                        variant="primary"
                      >
                        {t("Assign representative")}
                      </Button>
                    </div>
                  </Form>
                </details>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
