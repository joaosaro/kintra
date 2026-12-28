import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { useLocalizedPath } from "~/lib/i18n-react";
import { memberConnectionRelationshipOrder } from "~/lib/members/member-connections";

import * as styles from "./member-connection-groups.css";

import type {
  MemberConnection,
  MemberConnectionRelationship,
} from "~/lib/members/member-connections";

export type MemberConnectionGroupsProps = {
  connections: MemberConnection[];
};

const relationshipLabels = {
  interested: "Interested",
  member: "Member",
  owner: "Representative",
  supporter: "Supporter",
} as const satisfies Record<MemberConnectionRelationship, string>;

const visibleConnectionLimit = 3;

export function MemberConnectionGroups({ connections }: MemberConnectionGroupsProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const connectionGroups = memberConnectionRelationshipOrder
    .map((relationship) => ({
      connections: connections.filter((connection) =>
        connection.relationships.includes(relationship),
      ),
      relationship,
    }))
    .filter((group) => group.connections.length > 0);

  if (connectionGroups.length === 0) {
    return <p>{t("No Kintrae connections to show yet.")}</p>;
  }

  return (
    <div className={styles.groups}>
      {connectionGroups.map((group) => {
        const visibleConnections = group.connections.slice(0, visibleConnectionLimit);
        const hiddenConnections = group.connections.slice(visibleConnectionLimit);

        return (
          <section className={styles.group} key={group.relationship}>
            <span className={styles.relationshipType}>
              {t(relationshipLabels[group.relationship])}
            </span>
            <ul data-replay="mask">
              {visibleConnections.map((connection) => (
                <li key={connection.id}>
                  <Link to={localizedPath(`/organizations/${connection.slug}`)}>
                    {connection.name}
                  </Link>
                </li>
              ))}
            </ul>
            {hiddenConnections.length > 0 ? (
              <details className={styles.morePopover}>
                <summary
                  aria-label={t("Show {{count}} more", {
                    count: hiddenConnections.length,
                  })}
                >
                  +{hiddenConnections.length}
                </summary>
                <div>
                  <ul data-replay="mask">
                    {hiddenConnections.map((connection) => (
                      <li key={connection.id}>
                        <Link to={localizedPath(`/organizations/${connection.slug}`)}>
                          {connection.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
