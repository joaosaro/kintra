import { useTranslation } from "react-i18next";

import { SiteHeader } from "~/components/ui/site-header";
import { Tabs } from "~/components/ui/tabs";
import { normalizeLocale, translate } from "~/lib/i18n";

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
  const manifestoParagraphs: TKey[] = [
    "About manifesto paragraph 1",
    "About manifesto paragraph 2",
    "About manifesto paragraph 3",
    "About manifesto paragraph 4",
    "About manifesto paragraph 5",
  ];
  const faqs: Array<{ question: TKey; answer: TKey }> = [
    {
      question: "FAQ: What counts as a space or initiative on Kintra?",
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
      question: "FAQ: What is excluded from Kintra?",
      answer: "FAQ: Examples of groups that are excluded from Kintra.",
    },
    {
      question: "FAQ: What are some examples of spaces that fit Kintra?",
      answer: "FAQ: Examples of spaces that fit Kintra.",
    },
    {
      question: "FAQ: What are some examples of initiatives that fit Kintra?",
      answer: "FAQ: Examples of initiatives that fit Kintra.",
    },
  ];

  return (
    <div className={styles.page}>
      <SiteHeader mode="discovery" />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t("About")}</p>
          <h1 className={styles.title}>{t("About Kintrae")}</h1>
          <p className={styles.description}>{t("How Kintra decides what belongs on the map.")}</p>
        </header>
        <Tabs
          defaultValue="faqs"
          label={t("About sections")}
          tabs={[
            {
              id: "faqs",
              label: t("FAQs"),
              content: (
                <section className={styles.faqSection}>
                  <p className={styles.betaNote}>
                    {t(
                      "These criteria are still under beta consideration and may be revised as Kintra evolves.",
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
