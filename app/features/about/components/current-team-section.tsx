import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./about-page.css";

import type { TeamConnection, TeamConnectionRelationship } from "~/lib/team/current-team.server";

type CurrentTeamSectionProps = {
  connections: TeamConnection[];
};

const relationshipLabels = {
  interested: "Interested",
  member: "Member",
  owner: "Representative",
  supporter: "Supporter",
} as const satisfies Record<TeamConnectionRelationship, string>;

const visibleConnectionLimit = 3;
const relationshipOrder: TeamConnectionRelationship[] = [
  "owner",
  "member",
  "supporter",
  "interested",
];

export function CurrentTeamSection({ connections }: CurrentTeamSectionProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const connectionGroups = relationshipOrder
    .map((relationship) => ({
      connections: connections.filter((connection) =>
        connection.relationships.includes(relationship),
      ),
      relationship,
    }))
    .filter((group) => group.connections.length > 0);

  return (
    <section className={styles.teamSection} aria-labelledby="about-team-title">
      <div className={styles.teamIntro}>
        <p className={styles.kicker}>{t("Current team")}</p>
        <h2 className={styles.sectionTitle} id="about-team-title">
          {t("Who is building Kintrae?")}
        </h2>
        <p className={styles.visualText}>
          {t(
            "Right now the team is just João. He runs the stand-ups, takes the notes, and still loses every argument with himself. Please send help.",
          )}
        </p>
      </div>
      <article className={styles.teamCard}>
        <img
          alt={t("João Saro")}
          className={styles.teamPhoto}
          height="128"
          src="/images/team/joao-saro.jpg"
          width="128"
        />
        <div className={styles.teamBio}>
          <div>
            <h3 className={styles.teamName}>{t("João Saro")}</h3>
            <p className={styles.teamRole}>{t("Creator & all-around builder")}</p>
          </div>
          <p className={styles.teamDescription}>
            {t(
              "João is building Kintrae across product, design, engineering, research, content, and curation. Originally from Coimbra and now based in Lisbon, he started the project from a simple need: making community life easier to find, understand, and connect with.",
            )}
          </p>
          <ul className={styles.teamMetaList} aria-label={t("Team member details")}>
            <li>{t("Coimbra")}</li>
            <li>{t("Based in Lisbon")}</li>
            <li>{t("Portuguese")}</li>
            <li>{t("English")}</li>
          </ul>
          <div className={styles.teamConnections}>
            <h4>{t("Kintrae connections")}</h4>
            {connectionGroups.length === 0 ? (
              <p>{t("No Kintrae connections to show yet.")}</p>
            ) : (
              <div className={styles.teamConnectionGroups}>
                {connectionGroups.map((group) => {
                  const visibleConnections = group.connections.slice(0, visibleConnectionLimit);
                  const hiddenConnections = group.connections.slice(visibleConnectionLimit);

                  return (
                    <section className={styles.teamConnectionGroup} key={group.relationship}>
                      <span className={styles.teamConnectionType}>
                        {t(relationshipLabels[group.relationship])}
                      </span>
                      <ul>
                        {visibleConnections.map((connection) => (
                          <li key={connection.id}>
                            <Link to={localizedPath(`/organizations/${connection.slug}`)}>
                              {connection.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                      {hiddenConnections.length > 0 ? (
                        <details className={styles.teamConnectionsPopover}>
                          <summary
                            aria-label={t("Show {{count}} more", {
                              count: hiddenConnections.length,
                            })}
                          >
                            +{hiddenConnections.length}
                          </summary>
                          <div>
                            <ul>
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
            )}
          </div>
        </div>
      </article>
    </section>
  );
}
