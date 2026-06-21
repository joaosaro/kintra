import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { SiteHeader } from "~/components/ui/site-header";
import { normalizeLocale, translate } from "~/lib/i18n";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./about.css";

import type { Route } from "./+types/about";
import type en from "~/locales/en";

type TKey = keyof typeof en;

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    { title: translate(locale, "About - Kintra") },
    {
      name: "description",
      content: translate(locale, "About Kintra's purpose and values."),
    },
  ];
}

export function loader({ params }: Route.LoaderArgs) {
  return { locale: normalizeLocale(params.language) ?? "pt" };
}

export default function About() {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const paragraphs: TKey[] = [
    "About manifesto paragraph 1",
    "About manifesto paragraph 2",
    "About manifesto paragraph 3",
    "About manifesto paragraph 4",
    "About manifesto paragraph 5",
  ];

  return (
    <div className={styles.page}>
      <SiteHeader mode="discovery" />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t("Manifesto")}</p>
          <h1 className={styles.title}>{t("About Kintrae")}</h1>
        </header>
        <div className={styles.body}>
          {paragraphs.map((para) => (
            <p key={para} className={styles.para}>
              {t(para)}
            </p>
          ))}
          <p className={styles.closing}>{t("Because belonging is also participating.")}</p>
        </div>
        <aside className={styles.callout}>
          <p className={styles.calloutTitle}>{t("Questions and criteria")}</p>
          <p className={styles.calloutText}>
            {t(
              "Read the FAQ for how Kintra distinguishes spaces from initiatives and what kinds of groups fit the platform.",
            )}
          </p>
          <Link className={styles.calloutLink} to={localizedPath("/faq")}>
            {t("Open FAQ")}
          </Link>
        </aside>
        <footer className={styles.footer}>
          <p className={styles.notice}>
            {t(
              "This manifesto is a working draft, co-written with AI assistance as part of the MVP.",
            )}
          </p>
        </footer>
      </main>
    </div>
  );
}
