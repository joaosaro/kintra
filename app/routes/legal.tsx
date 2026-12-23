import { Link } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { ButtonLink } from "~/components/ui/button";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import { seoMeta } from "~/lib/seo";

import * as styles from "./legal.css";

import type { Route } from "./+types/legal";

const copy = {
  en: {
    title: "Content, media and legal contacts",
    lead: "How Kintrae handles contributed media, illegal-content notices, copyright and image-right concerns.",
    mediaTitle: "Media licence and consent",
    media: [
      "Uploaders must own the media or have permission to license it. They grant Kintrae a non-exclusive, worldwide, royalty-free licence to review, crop, resize, re-encode, publish, attribute, and remove accepted media for operating the directory.",
      "Identifiable people must have agreed to publication. Images of children require consent from a parent or legal guardian and must not reveal sensitive location or safety information.",
      "Kintrae may withhold or remove disputed, unsafe, misleading, or privacy-invasive media while a curator assesses it. Attribution requests should be included with the upload or sent through the notice form.",
    ],
    noticeTitle: "Notice and action",
    notice:
      "Anyone may report a precise item without an account. Include the exact URL, why you believe it is illegal or violates image/copyright rights, and a working email. Kintrae acknowledges the report with a reference, assesses sufficiently precise notices, records a reasoned decision, and communicates an outcome where required. Kintrae does not promise general monitoring.",
    contactTitle: "Points of contact",
    contact:
      "Use the notice form for user notices, copyright, and image-right requests. Public authorities should use the controller contact published in Kintrae’s legal identity notice and identify the legal authority, scope, and deadline of the request.",
    caveat:
      "Kintrae’s DSA classification, micro/small-enterprise exemptions, Article 9 basis, and Portuguese supervisory contacts remain subject to Portuguese counsel confirmation before public launch.",
    report: "Submit a legal notice",
  },
  pt: {
    title: "Conteúdos, média e contactos jurídicos",
    lead: "Como a Kintrae trata média contribuída, denúncias de conteúdo ilegal e questões de direitos de autor ou de imagem.",
    mediaTitle: "Licença de média e consentimento",
    media: [
      "Quem envia média deve ser titular dos direitos ou ter autorização para a licenciar. Concede à Kintrae uma licença não exclusiva, mundial e gratuita para rever, cortar, redimensionar, recodificar, publicar, atribuir e remover média aceite para operar o diretório.",
      "Pessoas identificáveis devem ter consentido na publicação. Imagens de crianças exigem consentimento do progenitor ou representante legal e não podem revelar localização sensível ou informação de segurança.",
      "A Kintrae pode suspender ou remover média contestada, insegura, enganadora ou invasiva da privacidade enquanto um curador a avalia. Pedidos de atribuição devem acompanhar o envio ou ser feitos no formulário de denúncia.",
    ],
    noticeTitle: "Denúncia e ação",
    notice:
      "Qualquer pessoa pode denunciar um item preciso sem conta. Indica o URL exato, porque consideras o conteúdo ilegal ou lesivo de direitos de imagem/autor e um email válido. A Kintrae acusa a receção com uma referência, avalia denúncias suficientemente precisas, regista uma decisão fundamentada e comunica o resultado quando exigido. A Kintrae não promete monitorização geral.",
    contactTitle: "Pontos de contacto",
    contact:
      "Usa o formulário para denúncias de utilizadores e pedidos de direitos de autor ou imagem. As autoridades públicas devem usar o contacto do responsável publicado no aviso de identidade legal e identificar a base jurídica, âmbito e prazo do pedido.",
    caveat:
      "A classificação da Kintrae ao abrigo do RSD, as isenções para micro/pequenas empresas, a base do artigo 9.º e os contactos portugueses de supervisão dependem de validação por advogado português antes do lançamento público.",
    report: "Enviar uma denúncia jurídica",
  },
} as const;

export function meta({ loaderData, location, matches }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";
  const content = copy[locale];

  return seoMeta(
    { location, matches },
    { locale, title: `${content.title} - Kintrae`, description: content.lead },
  );
}

export function loader({ params }: Route.LoaderArgs) {
  return { locale: normalizeLocale(params.language) ?? "pt" };
}

export default function LegalPage({ loaderData }: Route.ComponentProps) {
  const content = copy[loaderData.locale];

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Kintrae</p>
          <h1 className={styles.title}>{content.title}</h1>
          <p className={styles.lead}>{content.lead}</p>
        </header>
        <div className={styles.stack}>
          <section className={styles.card}>
            <h2>{content.mediaTitle}</h2>
            <ul>
              {content.media.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <section className={styles.card}>
            <h2>{content.noticeTitle}</h2>
            <p>{content.notice}</p>
          </section>
          <section className={styles.card}>
            <h2>{content.contactTitle}</h2>
            <p>{content.contact}</p>
            <p>{content.caveat}</p>
          </section>
          <div className={styles.actions}>
            <ButtonLink to={localizePath(loaderData.locale, "/legal/report")} variant="primary">
              {content.report}
            </ButtonLink>
            <Link to={localizePath(loaderData.locale, "/")}>Kintrae</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
