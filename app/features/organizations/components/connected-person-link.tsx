import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { useLocalizedPath } from "~/lib/i18n-react";

import { ConnectedPersonAvatar } from "./connected-person-avatar";
import * as styles from "./organization-profile.css";

import type { ConnectedPerson } from "~/lib/members/member-connections";

export type ConnectedPersonLinkProps = {
  isRepresentative?: boolean;
  person: ConnectedPerson;
};

export function ConnectedPersonLink({
  isRepresentative = false,
  person,
}: ConnectedPersonLinkProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <Link
      data-replay="mask"
      className={isRepresentative ? styles.connectedRepresentative : styles.connectedPerson}
      to={localizedPath(`/members/${person.userId}`)}
    >
      <ConnectedPersonAvatar
        avatarUrl={person.avatarUrl}
        className={
          isRepresentative ? styles.connectedRepresentativeAvatar : styles.connectedPersonAvatar
        }
        displayName={person.displayName}
      />
      <span>{person.displayName || t("Kintrae member")}</span>
    </Link>
  );
}
