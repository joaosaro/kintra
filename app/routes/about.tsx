import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Button, ButtonLink } from "~/components/ui/button";
import { Tabs } from "~/components/ui/tabs";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { useLocalizedPath } from "~/lib/i18n-react";
import { teamJoinInterests } from "~/lib/team/team-join";
import {
  createTeamJoinRequest,
  getTeamJoinFeedback,
  sendTeamJoinContactEmail,
} from "~/lib/team/team-join.server";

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

export function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const searchParams = new URL(request.url).searchParams;
  const tab = searchParams.get("tab");

  return {
    feedback: getTeamJoinFeedback(locale, searchParams),
    locale,
    tab: tab === "join" || tab === "faqs" || tab === "manifesto" ? tab : "what-is-it",
  };
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const formData = await request.formData();

  if (formData.get("intent") === "email-contact") {
    return sendTeamJoinContactEmail({ formData, locale });
  }

  const returnPath = `${localizePath(locale, "/about")}?tab=join`;
  const { headers, supabase, user } = await requireUser(request, returnPath);

  return createTeamJoinRequest({
    formData,
    headers,
    locale,
    supabase,
    userId: user.id,
  });
}

export default function About({ loaderData }: Route.ComponentProps) {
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
  const joinInterestLabels: Record<(typeof teamJoinInterests)[number], TKey> = {
    curation: "Curators",
    developers: "Developers",
    product: "Product manager",
    social_media: "Social media",
    ux_design: "UX design",
  };

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t("About")}</p>
          <h1 className={styles.title}>{t("What is it?")}</h1>
          <p className={styles.description}>{t("How Kintrae decides what belongs on the map.")}</p>
        </header>
        {loaderData.feedback ? (
          <div className={styles.alerts}>
            <Alert tone={loaderData.feedback.tone}>{loaderData.feedback.message}</Alert>
          </div>
        ) : null}
        <Tabs
          defaultValue={loaderData.tab}
          key={loaderData.tab}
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
                      {t("Find communities, understand them, and help keep the map useful.")}
                    </h2>
                    <p className={styles.visualText}>
                      {t(
                        "Kintrae gathers reviewed public records for associations, collectives, cooperatives, initiatives, and community spaces so people can discover where to participate.",
                      )}
                    </p>
                    <ButtonLink
                      trailingIcon={<Icon name="arrow-right" />}
                      to={localizedPath("/")}
                      variant="primary"
                    >
                      {t("Open the metropolitan map")}
                    </ButtonLink>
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
              id: "join",
              label: t("Join the team"),
              content: (
                <section className={styles.joinSection} aria-labelledby="about-join-title">
                  <div className={styles.joinIntro}>
                    <p className={styles.kicker}>{t("Open project")}</p>
                    <h2 className={styles.sectionTitle} id="about-join-title">
                      {t("Kintrae is open to collaboration.")}
                    </h2>
                    <p className={styles.visualText}>
                      {t(
                        "There are no single fixed roles. The project needs people who can share ownership across product, design, engineering, content, and curation.",
                      )}
                    </p>
                  </div>
                  <div className={styles.joinGrid}>
                    {teamJoinInterests.map((interest) => (
                      <article className={styles.joinRole} key={interest}>
                        <h3>{t(joinInterestLabels[interest])}</h3>
                        <p>{t(`Join role body: ${interest}` as TKey)}</p>
                      </article>
                    ))}
                  </div>
                  <div className={styles.joinActions}>
                    <div className={styles.joinCard}>
                      <h3>{t("Ask an admin to contact you")}</h3>
                      <p>
                        {t(
                          "Sign in, choose any areas you are open to helping with, and an admin will follow up.",
                        )}
                      </p>
                      <Form className={styles.joinForm} method="post">
                        <input name="intent" type="hidden" value="join-request" />
                        <fieldset className={styles.checkboxGroup}>
                          <legend>{t("Collaboration areas")}</legend>
                          <p className={styles.fieldHint}>
                            {t(
                              "Optional. Leave blank if you are open to discussing where you can help.",
                            )}
                          </p>
                          {teamJoinInterests.map((interest) => (
                            <label className={styles.checkboxLabel} key={interest}>
                              <input name="interests" type="checkbox" value={interest} />
                              <span>{t(joinInterestLabels[interest])}</span>
                            </label>
                          ))}
                        </fieldset>
                        <label className={styles.messageField}>
                          <span>{t("Optional note")}</span>
                          <textarea
                            name="message"
                            placeholder={t("Share what you would like to help with.")}
                            rows={4}
                          />
                        </label>
                        <Button type="submit" variant="primary">
                          {t("I want to collaborate")}
                        </Button>
                      </Form>
                    </div>
                    <div className={styles.joinCard}>
                      <h3>{t("Send a message")}</h3>
                      <p>
                        {t(
                          "Use this form if you prefer a direct note. It sends an email without exposing the contact address.",
                        )}
                      </p>
                      <Form className={styles.joinForm} method="post">
                        <input name="intent" type="hidden" value="email-contact" />
                        <label className={styles.honeypot} aria-hidden="true">
                          Company
                          <input name="company" tabIndex={-1} autoComplete="off" />
                        </label>
                        <label className={styles.messageField}>
                          <span>{t("Your name")}</span>
                          <input name="name" required autoComplete="name" />
                        </label>
                        <label className={styles.messageField}>
                          <span>{t("Your email")}</span>
                          <input name="email" required type="email" autoComplete="email" />
                        </label>
                        <fieldset className={styles.checkboxGroup}>
                          <legend>{t("Collaboration areas")}</legend>
                          <p className={styles.fieldHint}>
                            {t(
                              "Optional. Leave blank if you are open to discussing where you can help.",
                            )}
                          </p>
                          {teamJoinInterests.map((interest) => (
                            <label className={styles.checkboxLabel} key={interest}>
                              <input name="emailInterests" type="checkbox" value={interest} />
                              <span>{t(joinInterestLabels[interest])}</span>
                            </label>
                          ))}
                        </fieldset>
                        <label className={styles.messageField}>
                          <span>{t("Message")}</span>
                          <textarea
                            name="emailMessage"
                            placeholder={t("Share what you would like to help with.")}
                            required
                            rows={5}
                          />
                        </label>
                        <Button type="submit" variant="secondary">
                          {t("Send message")}
                        </Button>
                      </Form>
                    </div>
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
