import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useNavigation } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Tabs } from "~/components/ui/tabs";
import { useLocalizedPath } from "~/lib/i18n-react";

import { getAboutTabPath, parseAboutTab } from "../about-tabs";
import * as styles from "./about-page.css";
import { FaqsTab } from "./faqs-tab";
import { JoinTeamBanner } from "./join-team-banner";
import { JoinTeamTab } from "./join-team-tab";
import { ManifestoTab } from "./manifesto-tab";
import { SupportTab } from "./support-tab";
import { TransparencyTab } from "./transparency-tab";
import { WhatIsItTab } from "./what-is-it-tab";

import type { AboutTab } from "../about-tabs";
import type { ReactNode } from "react";
import type { TeamConnection } from "~/lib/team/current-team.server";

type AboutPageProps = {
  feedback: { tone: "error" | "success"; message: string } | null;
  formToken: string;
  tab: AboutTab;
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
  const localizedPath = useLocalizedPath();
  const navigate = useNavigate();
  const navigation = useNavigation();
  const { pathname } = useLocation();
  // Show the chosen tab while its navigation loads. Form submissions keep the current one.
  const pending =
    !navigation.formMethod && navigation.location?.pathname === pathname
      ? navigation.location
      : null;
  const activeTab = pending ? parseAboutTab(new URLSearchParams(pending.search).get("tab")) : tab;

  // Replaces the history entry so Back leaves the page instead of replaying tabs.
  function selectTab(value: string) {
    void navigate(localizedPath(getAboutTabPath(parseAboutTab(value))), {
      preventScrollReset: true,
      replace: true,
    });
  }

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
          onValueChange={selectTab}
          value={activeTab}
          label={t("About sections")}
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
              id: "transparency",
              label: t("Transparency"),
              content: withJoinBanner(<TransparencyTab />),
            },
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
