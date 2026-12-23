import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router";

import { Wordmark } from "~/components/brand";
import { Icon } from "~/components/icons";
import { aboutTabs, getAboutTabPath, parseAboutTab } from "~/features/about/about-tabs";
import { legalLinkLabels } from "~/features/legal/components/legal-page-labels";
import { unlocalizePath } from "~/lib/i18n";
import { useLocalizedPath } from "~/lib/i18n-react";
import { isReplayAvailable, reopenReplayChoice } from "~/lib/replay-choice";
import { instagramUrl } from "~/lib/seo";

import { footerLegalGroups } from "./footer-link-groups";
import * as styles from "./site-footer.css";

export function SiteFooter() {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const location = useLocation();
  const routePath = unlocalizePath(location.pathname);
  const currentAboutTab =
    routePath === "/about" ? parseAboutTab(new URLSearchParams(location.search).get("tab")) : null;

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <Link to={localizedPath("/")} aria-label={t("Kintrae home")}>
            <Wordmark size={24} />
          </Link>
        </div>
        <nav className={styles.group} aria-label={t("Footer navigation")}>
          <p className={styles.groupLabel}>Kintrae</p>
          <ul className={styles.list}>
            {aboutTabs.map((tab) => (
              <li key={tab.id}>
                <Link
                  className={styles.link}
                  to={localizedPath(getAboutTabPath(tab.id))}
                  aria-current={currentAboutTab === tab.id ? "page" : undefined}
                >
                  {t(tab.label)}
                </Link>
              </li>
            ))}
            <li>
              <a className={styles.link} href={instagramUrl} rel="noreferrer" target="_blank">
                <Icon className={styles.icon} name="instagram" />
                Instagram
              </a>
            </li>
          </ul>
        </nav>
        {footerLegalGroups.map((group) => (
          <nav key={group.label} className={styles.group} aria-label={t(group.label)}>
            <p className={styles.groupLabel}>{t(group.label)}</p>
            <ul className={styles.list}>
              {group.pages.map((page) => (
                <li key={page}>
                  <Link
                    className={styles.link}
                    to={localizedPath(`/legal/${page}`)}
                    aria-current={routePath === `/legal/${page}` ? "page" : undefined}
                  >
                    {t(legalLinkLabels[page])}
                  </Link>
                </li>
              ))}
              {group.label === "Legal" && isReplayAvailable ? (
                <li>
                  <button className={styles.linkButton} type="button" onClick={reopenReplayChoice}>
                    {t("Recording choice")}
                  </button>
                </li>
              ) : null}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
