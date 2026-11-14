import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { Button } from "~/components/ui/button";

import * as styles from "./community-idea-detail.css";

import type { CommunityIdeaMember } from "~/lib/community-ideas/types";

type Props = {
  membership: CommunityIdeaMember;
};

export function IdeaMembershipStatus({ membership }: Props) {
  const { t } = useTranslation();
  const isVisible = membership.visibility === "members";

  return (
    <div className={styles.membership}>
      <p>
        <strong>{t("You joined this idea")}</strong>
        {" · "}
        {isVisible
          ? t("Other people who joined can see you here.")
          : t("You are hidden from other people who joined.")}
      </p>
      <div className={styles.buttonRow}>
        <Form method="post">
          <input name="intent" type="hidden" value="set-visibility" />
          <input name="visibility" type="hidden" value={isVisible ? "private" : "members"} />
          <Button size="sm" type="submit">
            {isVisible ? t("Hide me from other joiners") : t("Show me to other joiners")}
          </Button>
        </Form>
        <Form method="post">
          <input name="intent" type="hidden" value="leave" />
          <Button size="sm" type="submit" variant="quiet">
            {t("Leave idea")}
          </Button>
        </Form>
      </div>
    </div>
  );
}
