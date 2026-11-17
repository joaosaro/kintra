import { useId } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";

import { ConnectedInterestedPeople } from "./connected-interested-people";
import { ConnectedPersonLink } from "./connected-person-link";
import * as styles from "./organization-profile.css";

import type {
  ConnectedPeopleGroup,
  MemberConnectionRelationship,
} from "~/lib/members/member-connections";

export type ConnectedPeopleGroupsProps = {
  groups: ConnectedPeopleGroup[];
};

const groupHeadings = {
  interested: "Interested people",
  member: "Members",
  owner: "Verified representative",
  supporter: "Supporters",
} as const satisfies Record<MemberConnectionRelationship, string>;

// Smaller Interested groups cost no more space than the preview, so list them.
const foldedInterestedMinimum = 3;

export function ConnectedPeopleGroups({ groups }: ConnectedPeopleGroupsProps) {
  const { t } = useTranslation();
  const idPrefix = useId();

  return (
    <div className={styles.connectedGroups}>
      {groups.map(({ people, relationship }) => {
        const headingId = `${idPrefix}-${relationship}`;
        const isRepresentative = relationship === "owner";

        return (
          <div className={styles.connectedGroup} key={relationship}>
            <h3 className={styles.connectedGroupHeading} id={headingId}>
              {isRepresentative ? (
                <span className={styles.connectedVerifiedHeading}>
                  <Icon name="check-circle" />
                  {t(groupHeadings[relationship])}
                </span>
              ) : (
                <>
                  <span>{t(groupHeadings[relationship])}</span>
                  <span className={styles.connectedGroupCount}>{people.length}</span>
                </>
              )}
            </h3>
            {relationship === "interested" && people.length >= foldedInterestedMinimum ? (
              <ConnectedInterestedPeople labelledBy={headingId} people={people} />
            ) : (
              <ul
                className={
                  isRepresentative ? styles.connectedRepresentativeList : styles.connectedMembers
                }
                aria-labelledby={headingId}
              >
                {people.map((person) => (
                  <li key={person.userId}>
                    <ConnectedPersonLink isRepresentative={isRepresentative} person={person} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
