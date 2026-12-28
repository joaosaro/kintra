import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./organization-profile.css";

import type { PublicConnectionPreview } from "~/lib/members/member-connections";

type ConnectedPeopleTeaserProps = {
  organizationSlug: string;
  preview: PublicConnectionPreview;
};

function trackSignInPrompt() {
  void import("~/lib/analytics.client").then(({ track }) =>
    track("sign_in_prompt_clicked", { source: "connections" }),
  );
}

/**
 * What signed-out visitors see in place of the people: the public total and a
 * sign-in link. It takes only the aggregate, so no identity can reach it.
 */
export function ConnectedPeopleTeaser({ organizationSlug, preview }: ConnectedPeopleTeaserProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const loginSearch = new URLSearchParams({
    next: localizedPath(`/organizations/${organizationSlug}`),
    context: "connections",
  });

  return (
    <>
      <div className={styles.connectedLead}>
        {/* One blank shape per person, capped; decorative, so never fake initials. */}
        <div
          className={`${styles.connectedAvatars} ${styles.connectedMemberBlurred}`}
          aria-hidden="true"
        >
          {Array.from({ length: preview.avatarCount }, (_, index) => (
            <span key={index} />
          ))}
        </div>
        <div>
          <p className={styles.connectedKicker}>{t("People connected here")}</p>
          <h2 id="people-connected-title">
            {t(preview.total === 1 ? "{{count}} person connected" : "{{count}} people connected", {
              count: preview.total,
            })}
          </h2>
        </div>
      </div>
      <div className={styles.connectedBody}>
        <p>{t("Names and pictures are visible once you sign in.")}</p>
        <ButtonLink
          size="sm"
          to={`${localizedPath("/login")}?${loginSearch.toString()}`}
          onClick={trackSignInPrompt}
        >
          {t("Sign in to see who is connected here")}
        </ButtonLink>
      </div>
    </>
  );
}
