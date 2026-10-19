import { useTranslation } from "react-i18next";

import * as styles from "./about-page.css";
import { ListOrderSection } from "./list-order-section";
import { MoneySection } from "./money-section";

export function TransparencyTab() {
  const { t } = useTranslation();

  return (
    <div className={styles.transparencySection}>
      <p className={styles.betaNote}>
        {t(
          "Kintrae is a volunteer project. Here we explain how the community list is ordered and how much money comes in and goes out.",
        )}
      </p>
      <ListOrderSection />
      <MoneySection />
    </div>
  );
}
