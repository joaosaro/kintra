import { SiteHeader } from "~/components/ui/site-header";
import { normalizeLocale, translate } from "~/lib/i18n";

import * as styles from "./faq.css";

import type { Route } from "./+types/faq";

const faqsPT = [
  {
    question: "O que conta como espaco ou iniciativa na Kintra?",
    answer:
      "Na Kintra, um espaco ou iniciativa deve estar aberto ao exterior. Isso significa que nao basta existir um grupo fechado, privado, ou apenas interno aos seus membros fundadores. Tem de haver alguma forma clara de participacao, acesso, inscricao, visita, colaboracao, apoio, ou envolvimento para pessoas de fora.",
  },
  {
    question: "O que e um espaco?",
    answer:
      "Um espaco e sobretudo um lugar a que as pessoas podem ir: uma sede, centro, oficina, loja cooperativa, espaco cultural, cozinha comunitaria, ou outro ponto fisico de encontro. Mesmo que tenha programacao ou membros, o elemento central e existir um local reconhecivel e acessivel ao publico exterior em algum grau.",
  },
  {
    question: "O que e uma iniciativa?",
    answer:
      "Uma iniciativa e sobretudo uma organizacao, pratica, programa, rede, ou projeto aberto a participacao para alem do nucleo organizador. Pode nao ter um espaco proprio e ainda assim caber na Kintra, desde que pessoas de fora possam descobrir a iniciativa e perceber como participar, apoiar, juntar-se, ou aparecer.",
  },
];

const faqsEN = [
  {
    question: "What counts as a space or initiative on Kintra?",
    answer:
      "On Kintra, a space or initiative must be open outward. That means it is not enough for a group to exist only as a closed, private, or purely internal circle. There needs to be some clear way for people from outside the founding group to participate, access, register, visit, collaborate, support, or otherwise get involved.",
  },
  {
    question: "What is a space?",
    answer:
      "A space is primarily a place people can go to: a headquarters, center, workshop, cooperative shop, cultural venue, community kitchen, or another physical point of gathering. Even if it has members or programming, the defining feature is that there is a recognizable place that is accessible to people beyond the core organizers in some way.",
  },
  {
    question: "What is an initiative?",
    answer:
      "An initiative is primarily an organization, practice, program, network, or project that is open to participation beyond its organizing core. It may not have its own venue and can still belong on Kintra, as long as people from outside can discover it and understand how to participate, support it, join, or show up.",
  },
];

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";
  return [
    { title: translate(locale, "FAQ - Kintra") },
    {
      name: "description",
      content: translate(
        locale,
        "Frequently asked questions about how Kintra classifies organizations.",
      ),
    },
  ];
}

export function loader({ params }: Route.LoaderArgs) {
  return { locale: normalizeLocale(params.language) ?? "pt" };
}

export default function Faq({ loaderData }: Route.ComponentProps) {
  const { locale } = loaderData;
  const faqs = locale === "en" ? faqsEN : faqsPT;

  return (
    <div className={styles.page}>
      <SiteHeader mode="discovery" />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>FAQ</p>
          <h1 className={styles.title}>
            {locale === "en" ? "Frequently Asked Questions" : "Perguntas Frequentes"}
          </h1>
          <p className={styles.description}>
            {locale === "en"
              ? "How Kintra decides what belongs on the map."
              : "Como a Kintra decide o que pertence ao mapa."}
          </p>
        </header>
        <div className={styles.list}>
          {faqs.map((item) => (
            <article key={item.question} className={styles.item}>
              <h2 className={styles.question}>{item.question}</h2>
              <p className={styles.answer}>{item.answer}</p>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
