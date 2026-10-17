import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Tabs } from "~/components/ui/tabs";
import { instagramUrl } from "~/lib/seo";

import * as styles from "./about-page.css";
import { FaqsTab } from "./faqs-tab";
import { JoinTeamBanner } from "./join-team-banner";
import { JoinTeamTab } from "./join-team-tab";
import { ManifestoTab } from "./manifesto-tab";
import { SupportTab } from "./support-tab";
import { WhatIsItTab } from "./what-is-it-tab";

import type { ReactNode } from "react";
import type { TeamConnection } from "~/lib/team/current-team.server";

type AboutPageProps = {
  feedback: { tone: "error" | "success"; message: string } | null;
  formToken: string;
  tab: "what-is-it" | "join" | "faqs" | "manifesto" | "support";
  teamConnections: TeamConnection[];
};

// The join tab already holds the form, so the banner pointing to it only
// follows the other tabs.
function withJoinBanner(content: ReactNode) {
  return (
    <>
      {content}
      <JoinTeamBanner />
    </>
  );
}

export function AboutPage({ feedback, formToken, tab, teamConnections }: AboutPageProps) {
  const { t } = useTranslation();

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t("About")}</p>
          <h1 className={styles.title}>{t("What is it?")}</h1>
          <p className={styles.description}>{t("How Kintrae decides what belongs on the map.")}</p>
        </header>
        {feedback ? (
          <div className={styles.alerts}>
            <Alert tone={feedback.tone}>{feedback.message}</Alert>
          </div>
        ) : null}
        <Tabs
          defaultValue={tab}
          key={tab}
          label={t("About sections")}
          listEnd={
            <a
              aria-label={t("Kintrae on Instagram")}
              className={styles.socialLink}
              href={instagramUrl}
              rel="noreferrer"
              target="_blank"
            >
              <Icon name="instagram" />
            </a>
          }
          tabs={[
            { id: "what-is-it", label: t("What is it?"), content: withJoinBanner(<WhatIsItTab />) },
            {
              id: "join",
              label: t("Join the team"),
              content: <JoinTeamTab formToken={formToken} teamConnections={teamConnections} />,
            },
            { id: "faqs", label: t("FAQs"), content: withJoinBanner(<FaqsTab />) },
            { id: "manifesto", label: t("Manifesto"), content: withJoinBanner(<ManifestoTab />) },
            {
              id: "support",
              label: t("Support"),
              content: withJoinBanner(<SupportTab formToken={formToken} />),
            },
          ]}
        />
      </main>
    </div>
  );
}
