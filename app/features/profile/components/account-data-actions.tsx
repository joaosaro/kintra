import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./user-profile.css";

export function AccountDataActions() {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <section className={styles.accountSection}>
      <h2>{t("Account data")}</h2>
      <p>{t("Download your data or permanently delete your account.")}</p>
      <ButtonLink to={localizedPath("/profile/account")}>{t("Manage account data")}</ButtonLink>
    </section>
  );
}
