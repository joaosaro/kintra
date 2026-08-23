import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/site-header";
import { Tabs } from "~/components/ui/tabs";
import { normalizeLocale, translate } from "~/lib/i18n";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./about.css";

import type { Route } from "./+types/about";
import type en from "~/locales/en";

type TKey = keyof typeof en;

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    { title: translate(locale, "About - Kintrae") },
    {
      name: "description",
      content: translate(locale, "About Kintrae's purpose and values."),
    },
  ];
}

export function loader({ params }: Route.LoaderArgs) {
  return { locale: normalizeLocale(params.language) ?? "pt" };
}

export default function About() {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const manifestoParagraphs: TKey[] = [
    "About manifesto paragraph 1",
    "About manifesto paragraph 2",
    "About manifesto paragraph 3",
    "About manifesto paragraph 4",
    "About manifesto paragraph 5",
  ];
  const faqs: Array<{ question: TKey; answer: TKey }> = [
    {
      question: "FAQ: What counts as a space or initiative on Kintrae?",
      answer: "FAQ: A space or initiative must be open outward.",
    },
    {
      question: "FAQ: What is a space?",
      answer: "FAQ: A space is primarily a place people can go to.",
    },
    {
      question: "FAQ: What is an initiative?",
      answer:
        "FAQ: An initiative is primarily an organization, practice, program, network, or project that is open beyond its organizing core.",
    },
    {
      question: "FAQ: What is excluded from Kintrae?",
      answer: "FAQ: Examples of groups that are excluded from Kintrae.",
    },
    {
      question: "FAQ: What are some examples of spaces that fit Kintrae?",
      answer: "FAQ: Examples of spaces that fit Kintrae.",
    },
    {
      question: "FAQ: What are some examples of initiatives that fit Kintrae?",
      answer: "FAQ: Examples of initiatives that fit Kintrae.",
    },
  ];
  const introSteps: Array<{ icon: "map-pin" | "search" | "bookmark"; title: TKey; body: TKey }> = [
    {
      icon: "map-pin",
      title: "About intro step 1 title",
      body: "About intro step 1 body",
    },
    {
      icon: "search",
      title: "About intro step 2 title",
      body: "About intro step 2 body",
    },
    {
      icon: "bookmark",
      title: "About intro step 3 title",
      body: "About intro step 3 body",
    },
  ];

  return (
    <div className={styles.page}>
      <SiteHeader mode="discovery" />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t("About")}</p>
          <h1 className={styles.title}>{t("What is it?")}</h1>
          <p className={styles.description}>{t("How Kintrae decides what belongs on the map.")}</p>
        </header>
        <Tabs
          defaultValue="what-is-it"
          label={t("About sections")}
          tabs={[
            {
              id: "what-is-it",
              label: t("What is it?"),
              content: (
                <section className={styles.whatSection} aria-labelledby="about-what-title">
                  <div className={styles.whatIntro}>
                    <p className={styles.kicker}>
                      {t("A public map for Lisbon metropolitan community life")}
                    </p>
                    <h2 className={styles.sectionTitle} id="about-what-title">
                      {t("Find groups, understand them, and help keep the map useful.")}
                    </h2>
                    <p className={styles.visualText}>
                      {t(
                        "Kintrae gathers reviewed public records for associations, collectives, cooperatives, initiatives, and community spaces so people can discover where to participate.",
                      )}
                    </p>
                    <Link className={styles.primaryLink} to={localizedPath("/")}>
                      {t("Open the metropolitan map")}
                      <Icon className={styles.linkIcon} name="arrow-right" />
                    </Link>
                  </div>
                  <div className={styles.steps} aria-label={t("How it works")}>
                    {introSteps.map((step, index) => (
                      <article className={styles.step} key={step.title as string}>
                        <span className={styles.stepNumber}>
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <Icon className={styles.stepIcon} name={step.icon} />
                        <h3 className={styles.stepTitle}>{t(step.title)}</h3>
                        <p className={styles.stepBody}>{t(step.body)}</p>
                      </article>
                    ))}
                  </div>
                </section>
              ),
            },
            {
              id: "faqs",
              label: t("FAQs"),
              content: (
                <section className={styles.faqSection}>
                  <p className={styles.betaNote}>
                    {t(
                      "These criteria are still under beta consideration and may be revised as Kintrae evolves.",
                    )}
                  </p>
                  <div className={styles.faqList}>
                    {faqs.map((item) => (
                      <article key={item.question as string} className={styles.faqItem}>
                        <h2 className={styles.question}>{t(item.question)}</h2>
                        <p className={styles.answer}>{t(item.answer)}</p>
                      </article>
                    ))}
                  </div>
                </section>
              ),
            },
            {
              id: "manifesto",
              label: t("Manifesto"),
              content: (
                <section className={styles.manifestoSection}>
                  <div className={styles.body}>
                    {manifestoParagraphs.map((para) => (
                      <p key={para} className={styles.para}>
                        {t(para)}
                      </p>
                    ))}
                    <p className={styles.closing}>
                      {t("Because belonging is also participating.")}
                    </p>
                  </div>
                  <footer className={styles.footer}>
                    <p className={styles.notice}>
                      {t(
                        "This manifesto is a working draft, co-written with AI assistance as part of the MVP.",
                      )}
                    </p>
                  </footer>
                </section>
              ),
            },
          ]}
        />
      </main>
    </div>
  );
}
