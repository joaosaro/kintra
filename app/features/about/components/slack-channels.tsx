import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { SlackLogo } from "~/components/slack-logo";
import { ButtonLink } from "~/components/ui/button";

import { slackWorkspaceUrl } from "./about-content";
import * as styles from "./about-page.css";

import type { TKey } from "./about-content";

type SlackChannelLink = { label: string; url: string };

export function SlackChannels({
  channels,
  description,
}: {
  channels: SlackChannelLink[];
  description: TKey;
}) {
  const { t } = useTranslation();

  return (
    <aside className={`${styles.joinCard} ${styles.slackCard}`} aria-labelledby="slack-title">
      <div className={styles.slackHeading}>
        <SlackLogo size={28} />
        <h3 id="slack-title">{t("Prefer Slack?")}</h3>
      </div>
      <p>{t(description)}</p>
      <div className={styles.slackActions}>
        {channels.map((channel) => (
          <ButtonLink
            key={channel.url}
            rel="noreferrer"
            target="_blank"
            to={channel.url}
            trailingIcon={<Icon name="external" />}
            variant="secondary"
          >
            {channel.label}
          </ButtonLink>
        ))}
        <ButtonLink
          rel="noreferrer"
          target="_blank"
          to={slackWorkspaceUrl}
          trailingIcon={<Icon name="external" />}
          variant="quiet"
        >
          {t("Open the Kintrae Slack")}
        </ButtonLink>
      </div>
    </aside>
  );
}
