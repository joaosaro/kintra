import { useTranslation } from "react-i18next";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Tabs } from "~/components/ui/tabs";

import * as styles from "./about-page.css";
import { CurrentTeamSection } from "./current-team-section";
import { FaqsTab } from "./faqs-tab";
import { JoinTeamBanner } from "./join-team-banner";
import { JoinTeamTab } from "./join-team-tab";
import { ManifestoTab } from "./manifesto-tab";
import { SupportTab } from "./support-tab";
import { WhatIsItTab } from "./what-is-it-tab";

import type { TeamConnection } from "~/lib/team/current-team.server";

type AboutPageProps = {
  feedback: { tone: "error" | "success"; message: string } | null;
  formToken: string;
  tab: "what-is-it" | "join" | "faqs" | "manifesto" | "support";
  teamConnections: TeamConnection[];
};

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
          tabs={[
            { id: "what-is-it", label: t("What is it?"), content: <WhatIsItTab /> },
            {
              id: "join",
              label: t("Join the team"),
              content: <JoinTeamTab formToken={formToken} />,
            },
            { id: "faqs", label: t("FAQs"), content: <FaqsTab /> },
            { id: "manifesto", label: t("Manifesto"), content: <ManifestoTab /> },
            { id: "support", label: t("Support"), content: <SupportTab formToken={formToken} /> },
          ]}
        />
        <CurrentTeamSection connections={teamConnections} />
        <JoinTeamBanner />
      </main>
    </div>
  );
}
