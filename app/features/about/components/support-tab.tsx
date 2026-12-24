import { useTranslation } from "react-i18next";
import { Form, useLocation, useRouteLoaderData } from "react-router";

import { Button, ButtonLink } from "~/components/ui/button";
import { LegalLinks } from "~/features/legal/components/legal-links";
import { useLocalizedPath } from "~/lib/i18n-react";
import { supportCategories } from "~/lib/support/support";

import { slackChannels, supportCategoryLabels } from "./about-content";
import * as styles from "./about-page.css";
import { SlackChannels } from "./slack-channels";

import type { AuthUser } from "~/lib/auth/user";

export function SupportTab({ formToken }: { formToken: string }) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const location = useLocation();
  const rootData = useRouteLoaderData("root") as { user: AuthUser | null } | undefined;
  const user = rootData?.user ?? null;
  const loginSearch = new URLSearchParams({
    next: `${location.pathname}?tab=support`,
  });

  return (
    <section className={styles.joinSection} aria-labelledby="about-support-title">
      <div className={styles.joinIntro}>
        <p className={styles.kicker}>{t("Support")}</p>
        <h2 className={styles.sectionTitle} id="about-support-title">
          {t("How can we help?")}
        </h2>
        <p className={styles.visualText}>
          {t(
            "Found a bug, have an idea, or spotted something wrong on a listing? Tell us and we will get back to you.",
          )}
        </p>
      </div>
      <div className={styles.joinCard}>
        {user ? (
          <>
            <p data-replay="mask">{t("We will reply to {{email}}.", { email: user.email })}</p>
            <LegalLinks pages={["privacy", "data-rights"]} />
            <Form className={styles.joinForm} method="post">
              <input name="intent" type="hidden" value="support-contact" />
              <input name="formToken" type="hidden" value={formToken} />
              <label className={styles.honeypot} aria-hidden="true">
                Company
                <input name="company" tabIndex={-1} autoComplete="off" />
              </label>
              <label className={styles.messageField}>
                <span>{t("Category")}</span>
                <select name="supportCategory" required defaultValue="">
                  <option value="" disabled>
                    {t("Choose a category")}
                  </option>
                  {supportCategories.map((category) => (
                    <option key={category} value={category}>
                      {t(supportCategoryLabels[category])}
                    </option>
                  ))}
                </select>
              </label>
              <label className={styles.messageField}>
                <span>{t("Message")}</span>
                <textarea
                  name="supportMessage"
                  placeholder={t("Describe what happened or what you would like to see.")}
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={6}
                />
              </label>
              <Button type="submit" variant="primary">
                {t("Send message")}
              </Button>
            </Form>
          </>
        ) : (
          <>
            <h3>{t("Sign in to contact support")}</h3>
            <p>{t("Support messages can only be sent by signed-in users.")}</p>
            <ButtonLink
              to={`${localizedPath("/login")}?${loginSearch.toString()}`}
              variant="primary"
            >
              {t("Sign in")}
            </ButtonLink>
          </>
        )}
      </div>
      <SlackChannels
        channels={[
          { label: "#report-bugs", url: slackChannels.reportBugs },
          { label: "#feedback", url: slackChannels.feedback },
        ]}
        description="Report bugs in #report-bugs or share ideas in #feedback on the Kintrae Slack workspace."
      />
    </section>
  );
}
