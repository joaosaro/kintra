import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";

import * as styles from "./organization-profile.css";

type ProfileDisclosureProps = {
  explanation: string | null;
  status: string;
  title: string;
};

/** Shows a disclosure's status, with the explanation collapsed behind a toggle. */
export function ProfileDisclosure({ explanation, status, title }: ProfileDisclosureProps) {
  const { t } = useTranslation();

  return (
    <div className={styles.disclosure}>
      <strong>{title}</strong>
      <p>{status}</p>
      {explanation ? (
        <details className={styles.disclosureDetails}>
          <summary>
            <span>{t("Read explanation")}</span>
            <Icon name="chevron-down" />
          </summary>
          <p className={styles.textBlock}>{explanation}</p>
        </details>
      ) : null}
    </div>
  );
}
