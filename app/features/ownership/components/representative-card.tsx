import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { Button } from "~/components/ui/button";

import * as styles from "./ownership-page.css";

import type { ClaimRepresentative } from "~/lib/ownership/types";

export type RepresentativeCardProps = {
  canRemove: boolean;
  isLast: boolean;
  isViewer: boolean;
  representative: ClaimRepresentative;
};

/** One representative. People can leave; only curators can remove someone else. */
export function RepresentativeCard({
  canRemove,
  isLast,
  isViewer,
  representative,
}: RepresentativeCardProps) {
  const { t } = useTranslation();
  const name = representative.displayName || t("Registered user");
  const action = isViewer ? t("Stop managing") : t("Remove");

  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div>
          <h3 className={styles.cardTitle} data-replay="mask">
            {name}
          </h3>
          {representative.email ? (
            <p className={styles.muted} data-replay="mask">
              {representative.email}
            </p>
          ) : null}
        </div>
        {isViewer ? <span className={styles.status}>{t("You")}</span> : null}
      </div>
      {isViewer || canRemove ? (
        <details className={styles.disclosure}>
          <summary className={styles.disclosureSummary}>{action}</summary>
          <Form className={styles.form} method="post">
            <input name="userId" type="hidden" value={representative.userId} />
            <p className={styles.muted} data-replay="mask">
              {isViewer
                ? t("You will no longer be able to edit this profile.")
                : t("{{name}} will no longer be able to edit this profile.", { name })}{" "}
              {isLast ? t("With no representatives left, Kintrae manages the profile.") : null}
            </p>
            <div className={styles.actions}>
              <Button
                name="intent"
                type="submit"
                value={isViewer ? "leave" : "remove"}
                variant="danger"
              >
                {isViewer ? t("Confirm and stop managing") : t("Confirm removal")}
              </Button>
            </div>
          </Form>
        </details>
      ) : null}
    </article>
  );
}
