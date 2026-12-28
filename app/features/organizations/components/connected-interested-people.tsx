import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";

import { ConnectedPersonAvatar } from "./connected-person-avatar";
import { ConnectedPersonLink } from "./connected-person-link";
import * as styles from "./organization-profile.css";

import type { ConnectedPerson } from "~/lib/members/member-connections";

export type ConnectedInterestedPeopleProps = {
  labelledBy: string;
  people: ConnectedPerson[];
};

const previewAvatarCount = 3;

function firstName(displayName: string) {
  return displayName.trim().split(/\s+/)[0] ?? "";
}

// Interested is the weakest tie and often the largest group, so it stays
// folded behind a short preview to keep the sticky sidebar short.
export function ConnectedInterestedPeople({ labelledBy, people }: ConnectedInterestedPeopleProps) {
  const { t } = useTranslation();
  const [first, second] = people.map(
    (person) => firstName(person.displayName) || t("Kintrae member"),
  );

  return (
    <details className={styles.connectedInterested}>
      <summary>
        <span className={styles.connectedMiniAvatars} aria-hidden="true">
          {people.slice(0, previewAvatarCount).map((person) => (
            <ConnectedPersonAvatar
              avatarUrl={person.avatarUrl}
              className={styles.connectedMiniAvatar}
              displayName={person.displayName}
              key={person.userId}
            />
          ))}
        </span>
        <span data-replay="mask">
          {t("{{first}}, {{second}} and {{count}} more", {
            count: people.length - 2,
            first,
            second,
          })}
        </span>
        <Icon name="chevron-down" />
      </summary>
      <ul className={styles.connectedMembers} aria-labelledby={labelledBy}>
        {people.map((person) => (
          <li key={person.userId}>
            <ConnectedPersonLink person={person} />
          </li>
        ))}
      </ul>
    </details>
  );
}
