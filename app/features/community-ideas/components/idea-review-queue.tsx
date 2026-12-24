import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Button, ButtonLink } from "~/components/ui/button";
import { Field, TextArea, TextInput } from "~/components/ui/field";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./community-ideas.css";

import type { CommunityIdeaSummary } from "~/lib/community-ideas/types";

export function IdeaReviewQueue({ ideas }: { ideas: CommunityIdeaSummary[] }) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>{t("Idea review")}</p>
            <h1>{t("Review community ideas")}</h1>
            <p>{t("Approve ideas that fit Kintrae's participation and safety boundaries.")}</p>
          </div>
        </header>

        {ideas.length === 0 ? (
          <div className={styles.empty}>
            <h2>{t("No ideas waiting for review")}</h2>
            <p>{t("New community ideas will appear here before they become public.")}</p>
          </div>
        ) : (
          <div className={styles.stack}>
            {ideas.map((idea) => (
              <article className={styles.card} key={idea.id}>
                <div>
                  <h2 data-replay="mask">{idea.title}</h2>
                  <p className={styles.multiline} data-replay="mask">
                    {idea.summary}
                  </p>
                </div>
                <div className={styles.actions}>
                  <ButtonLink data-replay="mask" to={localizedPath(`/ideas/${idea.slug}`)}>
                    {t("View idea")}
                  </ButtonLink>
                </div>
                <Form method="post" className={styles.reviewDecisionForm}>
                  <input type="hidden" name="ideaId" value={idea.id} />
                  <Field label={t("Factual basis")} required>
                    <TextArea name="factualBasis" minLength={10} required />
                  </Field>
                  <Field label={t("Policy or legal ground")} required>
                    <TextInput name="policyOrLegalGround" required />
                  </Field>
                  <Field label={t("Outcome summary")} required>
                    <TextArea name="outcomeSummary" minLength={10} required />
                  </Field>
                  <Field label={t("Restriction scope")} hint={t("Optional when approving")}>
                    <TextInput name="restrictionScope" />
                  </Field>
                  <Field label={t("Restriction duration")} hint={t("Optional when approving")}>
                    <TextInput name="restrictionDuration" />
                  </Field>
                  <Field label={t("Redress information")}>
                    <TextArea name="redressInformation" />
                  </Field>
                  <label className={styles.checkboxRow}>
                    <input type="checkbox" name="automationUsed" value="1" />
                    <span>{t("Automated means materially contributed to this decision")}</span>
                  </label>
                  <div className={styles.actions}>
                    <Button name="intent" value="approve" type="submit" variant="primary">
                      {t("Approve")}
                    </Button>
                    <Button name="intent" value="reject" type="submit">
                      {t("Reject")}
                    </Button>
                  </div>
                </Form>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
