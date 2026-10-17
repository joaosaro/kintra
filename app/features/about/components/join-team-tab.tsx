import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { Button } from "~/components/ui/button";
import { LegalLinks } from "~/features/legal/components/legal-links";
import { teamJoinInterests } from "~/lib/team/team-join";

import { joinInterestLabels, slackChannels, type TKey } from "./about-content";
import * as styles from "./about-page.css";
import { CurrentTeamSection } from "./current-team-section";
import { SlackChannels } from "./slack-channels";

import type { TeamConnection } from "~/lib/team/current-team.server";

export function JoinTeamTab({
  formToken,
  teamConnections,
}: {
  formToken: string;
  teamConnections: TeamConnection[];
}) {
  const { t } = useTranslation();

  return (
    <section className={styles.joinSection} aria-labelledby="about-join-title">
      <div className={styles.joinIntro}>
        <p className={styles.kicker}>{t("Open project")}</p>
        <h2 className={styles.sectionTitle} id="about-join-title">
          {t("Kintrae is open to collaboration.")}
        </h2>
        <p className={styles.visualText}>
          {t(
            "There are no single fixed roles. The project needs people who can share ownership across product, design, engineering, content, and curation.",
          )}
        </p>
      </div>
      <div className={styles.joinGrid}>
        {teamJoinInterests.map((interest) => (
          <article className={styles.joinRole} key={interest}>
            <h3>{t(joinInterestLabels[interest])}</h3>
            <p>{t(`Join role body: ${interest}` as TKey)}</p>
          </article>
        ))}
      </div>
      <CurrentTeamSection connections={teamConnections} />
      <div className={styles.joinActions} id="join-team-form">
        <div className={styles.joinCard}>
          <h3>{t("Ask an admin to contact you")}</h3>
          <p>
            {t(
              "Sign in, choose any areas you are open to helping with, and an admin will follow up.",
            )}
          </p>
          <LegalLinks pages={["privacy", "data-rights"]} />
          <Form className={styles.joinForm} method="post">
            <input name="intent" type="hidden" value="join-request" />
            <fieldset className={styles.checkboxGroup}>
              <legend>{t("Collaboration areas")}</legend>
              <p className={styles.fieldHint}>
                {t("Optional. Leave blank if you are open to discussing where you can help.")}
              </p>
              {teamJoinInterests.map((interest) => (
                <label className={styles.checkboxLabel} key={interest}>
                  <input name="interests" type="checkbox" value={interest} />
                  <span>{t(joinInterestLabels[interest])}</span>
                </label>
              ))}
            </fieldset>
            <label className={styles.messageField}>
              <span>{t("Optional note")}</span>
              <textarea
                name="message"
                placeholder={t("Share what you would like to help with.")}
                rows={4}
              />
            </label>
            <Button type="submit" variant="primary">
              {t("I want to collaborate")}
            </Button>
          </Form>
        </div>
        <div className={styles.joinCard}>
          <h3>{t("Send a message")}</h3>
          <p>
            {t(
              "Use this form if you prefer a direct note. It sends an email without exposing the contact address.",
            )}
          </p>
          <LegalLinks pages={["privacy", "data-rights"]} />
          <Form className={styles.joinForm} method="post">
            <input name="intent" type="hidden" value="email-contact" />
            <input name="formToken" type="hidden" value={formToken} />
            <label className={styles.honeypot} aria-hidden="true">
              Company
              <input name="company" tabIndex={-1} autoComplete="off" />
            </label>
            <label className={styles.messageField}>
              <span>{t("Your name")}</span>
              <input name="name" required autoComplete="name" />
            </label>
            <label className={styles.messageField}>
              <span>{t("Your email")}</span>
              <input name="email" required type="email" autoComplete="email" />
            </label>
            <fieldset className={styles.checkboxGroup}>
              <legend>{t("Collaboration areas")}</legend>
              <p className={styles.fieldHint}>
                {t("Optional. Leave blank if you are open to discussing where you can help.")}
              </p>
              {teamJoinInterests.map((interest) => (
                <label className={styles.checkboxLabel} key={interest}>
                  <input name="emailInterests" type="checkbox" value={interest} />
                  <span>{t(joinInterestLabels[interest])}</span>
                </label>
              ))}
            </fieldset>
            <label className={styles.messageField}>
              <span>{t("Message")}</span>
              <textarea
                name="emailMessage"
                placeholder={t("Share what you would like to help with.")}
                required
                rows={5}
              />
            </label>
            <Button type="submit" variant="secondary">
              {t("Send message")}
            </Button>
          </Form>
        </div>
      </div>
      <SlackChannels
        channels={[{ label: "#join-the-team", url: slackChannels.joinTheTeam }]}
        description="Chat with the team in the #join-the-team channel of the Kintrae Slack workspace."
      />
    </section>
  );
}
