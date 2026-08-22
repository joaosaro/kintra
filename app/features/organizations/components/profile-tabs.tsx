import { useTranslation } from "react-i18next";

import { profileSections } from "./organization-profile-data";
import * as styles from "./organization-profile.css";

import type { ProfileTabsProps } from "./organization-profile.types";

export function ProfileTabs({
  activeSection,
  isInitiative,
  isUmbrella,
  onSectionClick,
}: ProfileTabsProps) {
  const { t } = useTranslation();

  return (
    <nav className={styles.tabs} aria-label={t("Profile sections")}>
      {profileSections.map((section) => (
        <a
          aria-current={activeSection === section.id ? "location" : undefined}
          href={`#${section.id}`}
          key={section.id}
          onClick={(event) => onSectionClick(event, section.id)}
        >
          <span>
            {section.id === "map" && isUmbrella
              ? t("Local spaces")
              : section.id === "map" && isInitiative
                ? t("Area")
                : t(section.label)}
          </span>
        </a>
      ))}
    </nav>
  );
}
