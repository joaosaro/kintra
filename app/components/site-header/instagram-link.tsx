import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { instagramUrl } from "~/lib/seo";

import * as styles from "./site-header.css";

export function InstagramLink() {
  const { t } = useTranslation();

  return (
    <a
      aria-label={t("Kintrae on Instagram")}
      className={styles.socialLink}
      href={instagramUrl}
      rel="noreferrer"
      target="_blank"
    >
      <Icon className={styles.icon} name="instagram" />
    </a>
  );
}
