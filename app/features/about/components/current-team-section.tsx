import { useTranslation } from "react-i18next";

import { MemberConnectionGroups } from "~/features/members/components/member-connection-groups";

import * as styles from "./about-page.css";

import type { TeamConnection } from "~/lib/team/current-team.server";

type CurrentTeamSectionProps = {
  connections: TeamConnection[];
};

export function CurrentTeamSection({ connections }: CurrentTeamSectionProps) {
  const { t } = useTranslation();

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
            <MemberConnectionGroups connections={connections} />
          </div>
        </div>
      </article>
    </section>
  );
}
