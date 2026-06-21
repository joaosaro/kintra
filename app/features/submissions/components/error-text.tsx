import { useTranslation } from "react-i18next";

import * as styles from "./submission-form.css";

import type en from "~/locales/en";

type TKey = keyof typeof en;

export function ErrorText({ children }: { children?: string }) {
  const { t } = useTranslation();

  return children ? (
    <span className={styles.error} role="alert">
      {t(children as TKey)}
    </span>
  ) : null;
}
