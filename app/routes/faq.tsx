import { useTranslation } from "react-i18next";

import { SiteHeader } from "~/components/site-header";
import { normalizeLocale, translate } from "~/lib/i18n";
import { seoMeta } from "~/lib/seo";

import * as styles from "./faq.css";

import type { Route } from "./+types/faq";
import type en from "~/locales/en";

type TKey = keyof typeof en;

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
    answer: "FAQ: Examples of communities that are excluded from Kintrae.",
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

export function meta({ loaderData, location, matches }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return seoMeta(
    { location, matches },
    {
      locale,
      title: translate(locale, "FAQ - Kintrae"),
      description: translate(
        locale,
        "Frequently asked questions about how Kintrae classifies organizations.",
      ),
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        inLanguage: locale,
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: translate(locale, item.question),
          acceptedAnswer: { "@type": "Answer", text: translate(locale, item.answer) },
        })),
      },
    },
  );
}

export function loader({ params }: Route.LoaderArgs) {
  return { locale: normalizeLocale(params.language) ?? "pt" };
}

export default function Faq() {
  const { t } = useTranslation();

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>FAQ</p>
          <h1 className={styles.title}>{t("Frequently Asked Questions")}</h1>
          <p className={styles.description}>{t("How Kintrae decides what belongs on the map.")}</p>
          <p className={styles.betaNote}>
            {t(
              "These criteria are still under beta consideration and may be revised as Kintrae evolves.",
            )}
          </p>
        </header>
        <div className={styles.list}>
          {faqs.map((item) => (
            <article key={item.question as string} className={styles.item}>
              <h2 className={styles.question}>{t(item.question)}</h2>
              <p className={styles.answer}>{t(item.answer)}</p>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
