import { useTranslation } from "react-i18next";

import { useLocale } from "~/lib/i18n-react";

import * as styles from "./community-idea-detail.css";

type Props = {
  authorDisplayName: string;
  createdAt: string;
  isOrganizerUpdate?: boolean;
};

export function IdeaTimelineEntryMeta({
  authorDisplayName,
  createdAt,
  isOrganizerUpdate = false,
}: Props) {
  const { t } = useTranslation();
  const locale = useLocale();

  return (
    <div className={styles.entryMeta}>
      {isOrganizerUpdate ? <span className={styles.updateBadge}>{t("Update")}</span> : null}
      {/* The server blanks the organizer's name for viewers who may not see it. */}
      <strong data-replay="mask">{authorDisplayName || t("Organizer")}</strong>
      <time dateTime={createdAt}>
        {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(createdAt))}
      </time>
    </div>
  );
}
