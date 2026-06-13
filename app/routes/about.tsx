import { Link } from "react-router";

import { SiteHeader } from "~/components/ui/site-header";
import { normalizeLocale, translate } from "~/lib/i18n";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./about.css";

import type { Route } from "./+types/about";

const manifestoPT = [
  "Acreditamos que uma cidade não se conhece apenas pelas suas ruas, edifícios ou serviços, mas pelas pessoas que se juntam para cuidar, criar, resistir, aprender e celebrar em comum.",
  "O Kintrae nasce para tornar visíveis associações, colectivos, cooperativas, espaços culturais e iniciativas locais que constroem comunidade todos os dias. Queremos facilitar o encontro entre quem procura pertença e quem já está a criar lugares de participação, apoio e vida colectiva.",
  "A plataforma não existe para substituir essas comunidades, nem para falar por elas. Existe para as aproximar das pessoas, respeitando a sua autonomia, diversidade e identidade própria.",
  "O Kintrae não defende uma linha partidária ou ideológica única. Cada colectivo poderá ter a sua visão, a sua causa e a sua forma de actuar. A plataforma, em si, não será activista para além do seu objectivo central: mapear, dar visibilidade e facilitar o acesso à vida comunitária. Ainda assim, assume de forma clara a defesa dos direitos humanos, das liberdades fundamentais, da comunidade, da fraternidade e da dignidade de todas as pessoas.",
  "Queremos uma ferramenta simples, aberta e cuidada, que ajude mais pessoas a encontrar o seu lugar na vida colectiva da cidade.",
];

const manifestoEN = [
  "We believe a city is not known only by its streets, buildings, or services — but by the people who come together to care, create, resist, learn, and celebrate in common.",
  "Kintrae was born to make visible the associations, collectives, cooperatives, cultural spaces, and local initiatives that build community every day. We want to ease the connection between those seeking belonging and those already creating spaces for participation, support, and collective life.",
  "The platform does not exist to replace these communities, or to speak for them. It exists to bring them closer to people, respecting their autonomy, diversity, and own identity.",
  "Kintrae does not champion any single party line or ideology. Each collective may hold its own vision, its own cause, and its own way of acting. The platform itself will not be activist beyond its central purpose: to map, give visibility, and facilitate access to community life. Even so, it clearly stands for human rights, fundamental freedoms, community, fraternity, and the dignity of all people.",
  "We want a simple, open, and careful tool that helps more people find their place in the collective life of the city.",
];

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

export default function About({ loaderData }: Route.ComponentProps) {
  const { locale } = loaderData;
  const localizedPath = useLocalizedPath();
  const paragraphs = locale === "en" ? manifestoEN : manifestoPT;
  const closing =
    locale === "en"
      ? "Because belonging is also participating."
      : "Porque pertencer também é participar.";
  const notice =
    locale === "en"
      ? "This manifesto is a working draft, co-written with AI assistance as part of the MVP."
      : "Este manifesto é um rascunho provisório, co-redigido com apoio de IA no âmbito do MVP.";

  return (
    <div className={styles.page}>
      <SiteHeader mode="discovery" />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Manifesto</p>
          <h1 className={styles.title}>{locale === "en" ? "About Kintrae" : "Sobre o Kintrae"}</h1>
        </header>
        <div className={styles.body}>
          {paragraphs.map((para, i) => (
            <p key={i} className={styles.para}>
              {para}
            </p>
          ))}
          <p className={styles.closing}>{closing}</p>
        </div>
        <aside className={styles.callout}>
          <p className={styles.calloutTitle}>
            {locale === "en" ? "Questions and criteria" : "Perguntas e criterios"}
          </p>
          <p className={styles.calloutText}>
            {locale === "en"
              ? "Read the FAQ for how Kintra distinguishes spaces from initiatives and what kinds of groups fit the platform."
              : "Le a FAQ para perceber como a Kintra distingue espacos de iniciativas e que tipos de grupos cabem na plataforma."}
          </p>
          <Link className={styles.calloutLink} to={localizedPath("/faq")}>
            {locale === "en" ? "Open FAQ" : "Abrir FAQ"}
          </Link>
        </aside>
        <footer className={styles.footer}>
          <p className={styles.notice}>{notice}</p>
        </footer>
      </main>
    </div>
  );
}
