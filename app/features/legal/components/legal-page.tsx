import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./legal-page.css";

export type LegalPageId =
  | "privacy"
  | "terms"
  | "legal-notice"
  | "data-rights"
  | "cookies"
  | "reporting";

type LegalSection = {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

type LegalCopy = {
  eyebrow: string;
  title: string;
  description: string;
  notice: string;
  version: string;
  sections: LegalSection[];
};

const navItems: Array<{ id: LegalPageId; label: Record<"en" | "pt", string> }> = [
  { id: "privacy", label: { en: "Privacy", pt: "Privacidade" } },
  { id: "terms", label: { en: "Terms", pt: "Termos" } },
  { id: "legal-notice", label: { en: "Legal identity", pt: "Identidade legal" } },
  { id: "data-rights", label: { en: "Data rights", pt: "Direitos sobre os dados" } },
  { id: "cookies", label: { en: "Storage and cookies", pt: "Armazenamento e cookies" } },
  { id: "reporting", label: { en: "Report content", pt: "Denunciar conteúdo" } },
];

const copy: Record<"en" | "pt", Record<LegalPageId, LegalCopy>> = {
  en: {
    privacy: {
      eyebrow: "Privacy notice",
      title: "How Kintrae handles personal data",
      description:
        "A plain-language overview of the data used to operate a bilingual community directory.",
      notice:
        "Controller identity, physical address, direct contact, and registration or tax identifiers must be confirmed by Portuguese counsel before launch. The current product owner should replace this notice with the verified details before collecting production data.",
      version: "Version 0.1 · 10 September 2026 · Review before public launch",
      sections: [
        {
          id: "controller",
          title: "Controller and contact",
          paragraphs: [
            "Kintrae is currently a project operated by its product team. The legal controller, registered name, physical address, direct privacy email, and any applicable registration or tax identifiers are pending confirmation. Do not treat a general project contact as a substitute for the verified controller identity.",
          ],
        },
        {
          id: "data",
          title: "Data we may use",
          bullets: [
            "Account details such as name, email address, profile image, locale, and authentication records.",
            "Contribution details such as organization information, contact details, source links, location choices, supporting notes, ownership claims, and uploaded media.",
            "Community participation details such as ideas, replies, memberships, and personal affiliations. Affiliation visibility is private by default.",
            "A proportionate age confirmation for public posting. Kintrae does not collect government ID for this check by default.",
            "Messages sent to the team and operational records needed to secure, moderate, troubleshoot, and improve the service.",
            "Public or third-party sources used to verify directory records, including public organization websites and contact pages.",
          ],
        },
        {
          id: "purposes",
          title: "Purposes and lawful bases",
          paragraphs: [
            "Kintrae uses data to provide requested account and directory features, review and publish community records, handle ownership and safety reports, respond to contact requests, protect users and the service, and meet legal obligations. The applicable basis may be performance of a requested service, legitimate interests, consent, or a legal obligation, depending on the feature and the final legal assessment. Special-category data is not requested as a requirement for ordinary directory use and must not be inferred or published without a documented lawful basis and appropriate safeguards.",
          ],
        },
        {
          id: "sharing",
          title: "Recipients and transfers",
          paragraphs: [
            "Data may be processed by service providers used for authentication, hosting and database operations, email delivery, maps, geocoding, and security. Current architecture references Google authentication, Supabase, Resend, OpenFreeMap, Photon, and Nominatim. The final provider list, roles, regions, transfer safeguards, and contract disclosures must be verified before launch.",
          ],
        },
        {
          id: "retention",
          title: "Retention",
          paragraphs: [
            "Kintrae should keep each record only as long as needed for its stated purpose, safety, dispute handling, and any justified legal retention. The final retention schedule must cover accounts, submissions, claims, messages, reports, moderation records, logs, backups, and deleted-account content.",
          ],
        },
        {
          id: "rights",
          title: "Your rights and complaints",
          paragraphs: [
            "Depending on the circumstances, you may request access, correction, deletion, restriction, portability, or object to processing. You may withdraw consent where processing relies on consent. Contact the verified privacy address listed in the final controller notice. You may also complain to the Portuguese data protection authority, CNPD.",
          ],
        },
      ],
    },
    terms: {
      eyebrow: "Terms of use",
      title: "Use Kintrae with care",
      description:
        "Rules for directory records, community ideas, contributions, and participation.",
      notice:
        "These terms are a product draft for counsel review. The verified controller identity, service classification, age model, moderation process, and final contact details must be approved before launch.",
      version: "Version 0.1 · 10 September 2026 · Draft for legal review",
      sections: [
        {
          id: "service",
          title: "What Kintrae provides",
          paragraphs: [
            "Kintrae helps people discover community organizations, spaces, initiatives, and opportunities to participate. Directory records are reviewed editorial content, not guarantees, endorsements, or proof that an organization is safe, active, or officially represented.",
          ],
        },
        {
          id: "user-content",
          title: "Your content",
          paragraphs: [
            "Only submit information you are allowed to share. Do not upload images, names, logos, or documents without the necessary rights and permissions. Do not include private details, identity documents, passwords, medical information, or sensitive information about another person. You remain responsible for the accuracy and lawfulness of what you submit.",
          ],
        },
        {
          id: "age",
          title: "Minimum age for public posting",
          paragraphs: [
            "Kintrae currently uses an adult-only model for public participation. You must be at least 18 to publish a community idea, join an idea with visible participation, post an organizer update, or reply publicly. Do not post on behalf of someone under 18. Kintrae uses a checkbox confirmation by default and does not ask for government ID unless a specific safety or legal review shows a stronger check is necessary.",
          ],
        },
        {
          id: "prohibited",
          title: "Content rules",
          bullets: [
            "No threats, harassment, discrimination, sexual exploitation, doxxing, fraud, impersonation, or unlawful instructions.",
            "No spam, malware, scraped personal data, or content designed to manipulate or evade moderation.",
            "No claims that imply official representation unless you can substantiate the relationship.",
            "Respect the privacy and dignity of community members, especially children and people in vulnerable situations.",
          ],
        },
        {
          id: "moderation",
          title: "Review and moderation",
          paragraphs: [
            "Kintrae may hold, edit, decline, restrict, or remove content that is inaccurate, unsafe, unlawful, outside scope, or inconsistent with these rules. Decisions should be reviewed by people, recorded with a reason, and communicated with an appropriate path to correct or challenge the decision. The public reporting route is available from this legal section.",
          ],
        },
        {
          id: "availability",
          title: "Availability and changes",
          paragraphs: [
            "Features may change while Kintrae is being developed. Kintrae may suspend access when needed for security, moderation, or legal compliance. Material changes to these terms should be published with a new version date and, where appropriate, a notice to affected users.",
          ],
        },
      ],
    },
    "legal-notice": {
      eyebrow: "Legal identity",
      title: "Who operates Kintrae",
      description: "Provider identification and direct contact information for the service.",
      notice:
        "This page is intentionally marked for completion. Portuguese counsel must confirm the controller or provider's legal name, address, direct email, and applicable registration or tax identifiers before launch.",
      version: "Version 0.1 · 10 September 2026 · Identity details pending confirmation",
      sections: [
        {
          id: "provider",
          title: "Provider details",
          bullets: [
            "Legal name: pending confirmation.",
            "Physical address: pending confirmation.",
            "Direct email for legal and privacy matters: pending confirmation.",
            "Registration and tax identifiers: pending confirmation, where applicable.",
            "Data protection officer: none appointed or confirmed in the current repository.",
          ],
        },
        {
          id: "service",
          title: "Service description",
          paragraphs: [
            "Kintrae is a bilingual Lisbon-area community directory and participation service. It publishes reviewed organization records and hosts user contributions such as community ideas, replies, affiliations, ownership claims, and media submissions.",
          ],
        },
        {
          id: "contact",
          title: "Contact routes",
          paragraphs: [
            "For now, use the team contact route on the About page for a general project message. A dedicated verified legal and privacy address must replace this interim route before public launch.",
          ],
        },
      ],
    },
    "data-rights": {
      eyebrow: "Data rights",
      title: "Ask about your data",
      description:
        "A practical route for access, correction, deletion, restriction, portability, objection, and consent withdrawal.",
      notice:
        "The direct rights-request email and identity-verification workflow still require controller confirmation. Until then, send a general request through the About page and avoid including identity documents in the first message.",
      version: "Version 0.1 · 10 September 2026 · Workflow draft for legal review",
      sections: [
        {
          id: "request",
          title: "What to include",
          bullets: [
            "Your name and the email or account identifier connected to the request.",
            "The right you want to exercise and the records or feature involved.",
            "Enough context for Kintrae to locate the data without sending unnecessary sensitive information.",
            "A safe way to ask follow-up questions if identity verification is needed.",
          ],
          paragraphs: [
            "You can submit the public intake form directly: use the data-rights request form. Do not send identity documents in the first message; a curator will explain a proportionate verification step if needed.",
          ],
        },
        {
          id: "process",
          title: "How requests should be handled",
          paragraphs: [
            "Kintrae should acknowledge requests, verify identity proportionately, search relevant systems and processors, respond within the applicable legal deadline, and explain any restriction or refusal. Requests to withdraw consent should be as easy as the original disclosure. The final workflow must define escalation, logging, retention, and third-party data handling.",
          ],
        },
        {
          id: "complaints",
          title: "Complaints",
          paragraphs: [
            "If you believe your request was not handled correctly, contact the verified controller or privacy address once published. You may also contact the Portuguese data protection authority, CNPD.",
          ],
        },
      ],
    },
    cookies: {
      eyebrow: "Storage and cookies",
      title: "What the browser stores",
      description:
        "A short notice about authentication, language preference, and external requests.",
      notice:
        "The final cookie and consent configuration must be reviewed against the production hosting and analytics setup. The current repository does not evidence an analytics tracker or advertising cookie.",
      version: "Version 0.1 · 10 September 2026 · Review before production",
      sections: [
        {
          id: "essential",
          title: "Essential storage",
          paragraphs: [
            "Kintrae uses an HTTP-only locale cookie to remember the selected language. Supabase authentication also uses cookies needed to maintain a signed-in session and refresh it securely. These are required for requested features and should not be used for advertising or cross-site tracking.",
          ],
        },
        {
          id: "external",
          title: "External requests",
          paragraphs: [
            "Map tiles, address search, boundary lookup, authentication, and email workflows may involve external providers. Their servers may receive technical request data such as an IP address, browser information, referrer, or query text. The provider list and links to their notices must be finalized before launch.",
          ],
        },
        {
          id: "choices",
          title: "Your choices",
          paragraphs: [
            "You can clear browser storage or block non-essential requests through browser controls. Blocking essential session storage may prevent sign-in or other requested features from working.",
          ],
        },
      ],
    },
    reporting: {
      eyebrow: "Content reporting",
      title: "Report a legal or safety concern",
      description:
        "Use this route to flag content that may be unlawful, unsafe, inaccurate, or harmful.",
      notice:
        "A dedicated unauthenticated notice-and-action form is still required for launch. Until it is available, use the About page contact route and include the exact URL, the reason for the report, and a safe reply address where follow-up is needed.",
      version: "Version 0.1 · 10 September 2026 · Reporting workflow draft",
      sections: [
        {
          id: "report",
          title: "What to report",
          bullets: [
            "The exact Kintrae URL or record identifier.",
            "Why the content may be unlawful, unsafe, misleading, or infringe your rights.",
            "Relevant dates, context, and supporting links where available.",
            "A good-faith confirmation that the information is accurate to the best of your knowledge.",
            "Your contact details only when follow-up is needed; do not include unnecessary personal data.",
          ],
        },
        {
          id: "decisions",
          title: "What happens next",
          paragraphs: [
            "Kintrae should acknowledge a report, assess urgency, preserve relevant evidence, decide whether to restrict or remove content, and provide a reasoned outcome where the law and safety permit. People affected by a decision should have an appropriate way to challenge it. The final workflow and response times require legal and moderation approval.",
          ],
        },
        {
          id: "urgent",
          title: "Immediate danger",
          paragraphs: [
            "Kintrae is not an emergency service. If someone faces immediate danger, contact the appropriate emergency or safeguarding service first, then report the Kintrae content when safe to do so.",
          ],
        },
      ],
    },
  },
  pt: {
    privacy: {
      eyebrow: "Aviso de privacidade",
      title: "Como a Kintrae trata dados pessoais",
      description:
        "Uma visão clara dos dados usados para operar um diretório comunitário bilingue.",
      notice:
        "A identidade do responsável, morada física, contacto direto e identificadores de registo ou fiscais têm de ser confirmados por assessoria jurídica portuguesa antes do lançamento. Os dados verificados devem substituir este aviso antes da recolha de dados em produção.",
      version: "Versão 0.1 · 10 de setembro de 2026 · Rever antes do lançamento",
      sections: [
        {
          id: "controller",
          title: "Responsável e contacto",
          paragraphs: [
            "A Kintrae é atualmente um projeto desenvolvido pela sua equipa de produto. O responsável legal, nome registado, morada física, email direto de privacidade e eventuais identificadores de registo ou fiscais aguardam confirmação. Um contacto geral do projeto não substitui a identidade verificada do responsável.",
          ],
        },
        {
          id: "data",
          title: "Dados que podemos utilizar",
          bullets: [
            "Dados de conta, como nome, email, imagem de perfil, idioma e registos de autenticação.",
            "Dados de contribuições, como informação sobre organizações, contactos, fontes, escolhas de localização, notas, pedidos de representação e conteúdos multimédia.",
            "Dados de participação comunitária, como ideias, respostas, membros e afiliações pessoais. A visibilidade das afiliações é privada por defeito.",
            "Uma confirmação proporcional de idade para publicação pública. A Kintrae não recolhe documento de identificação para esta verificação por defeito.",
            "Mensagens enviadas à equipa e registos operacionais necessários para segurança, moderação, suporte e melhoria do serviço.",
            "Fontes públicas ou de terceiros usadas para verificar registos do diretório, incluindo sites e páginas de contacto de organizações.",
          ],
        },
        {
          id: "purposes",
          title: "Finalidades e bases legais",
          paragraphs: [
            "A Kintrae utiliza dados para disponibilizar funcionalidades de conta e diretório, rever e publicar registos, tratar pedidos de representação e denúncias, responder a contactos, proteger pessoas e cumprir obrigações legais. A base aplicável pode ser a execução de um serviço pedido, interesses legítimos, consentimento ou obrigação legal, consoante a funcionalidade e a avaliação jurídica final. Dados de categorias especiais não são necessários para o uso normal do diretório e não devem ser inferidos ou publicados sem base legal documentada e salvaguardas adequadas.",
          ],
        },
        {
          id: "sharing",
          title: "Destinatários e transferências",
          paragraphs: [
            "Os dados podem ser tratados por prestadores usados para autenticação, alojamento e base de dados, envio de email, mapas, geocodificação e segurança. A arquitetura atual referencia Google, Supabase, Resend, OpenFreeMap, Photon e Nominatim. A lista final, funções, regiões, salvaguardas de transferência e contratos devem ser verificados antes do lançamento.",
          ],
        },
        {
          id: "retention",
          title: "Conservação",
          paragraphs: [
            "A Kintrae deve conservar cada registo apenas durante o tempo necessário para a finalidade, segurança, resolução de litígios e conservação legal justificada. O prazo final deve abranger contas, contribuições, pedidos, mensagens, denúncias, moderação, registos técnicos, cópias de segurança e conteúdos de contas eliminadas.",
          ],
        },
        {
          id: "rights",
          title: "Direitos e reclamações",
          paragraphs: [
            "Consoante o caso, pode pedir acesso, retificação, eliminação, limitação, portabilidade ou opor-se ao tratamento. Pode retirar o consentimento quando o tratamento depender dele. Contacte o endereço verificado indicado no aviso final. Pode também apresentar reclamação à CNPD.",
          ],
        },
      ],
    },
    terms: {
      eyebrow: "Termos de utilização",
      title: "Utiliza a Kintrae com cuidado",
      description: "Regras para registos, ideias comunitárias, contribuições e participação.",
      notice:
        "Estes termos são um rascunho de produto para revisão jurídica. A identidade do responsável, classificação do serviço, modelo etário, processo de moderação e contactos finais devem ser aprovados antes do lançamento.",
      version: "Versão 0.1 · 10 de setembro de 2026 · Rascunho para revisão jurídica",
      sections: [
        {
          id: "service",
          title: "O que a Kintrae disponibiliza",
          paragraphs: [
            "A Kintrae ajuda a descobrir organizações, espaços, iniciativas e oportunidades comunitárias. Os registos são conteúdo editorial revisto, não garantias, recomendações ou prova de que uma organização é segura, ativa ou oficialmente representada.",
          ],
        },
        {
          id: "user-content",
          title: "Os teus conteúdos",
          paragraphs: [
            "Envia apenas informação que podes partilhar. Não carregues imagens, nomes, logótipos ou documentos sem os direitos e permissões necessários. Não incluas dados privados, documentos de identificação, palavras-passe, informação médica ou dados sensíveis de outra pessoa. És responsável pela exatidão e legalidade do que submetes.",
          ],
        },
        {
          id: "age",
          title: "Idade mínima para publicação pública",
          paragraphs: [
            "A Kintrae usa atualmente um modelo apenas para adultos na participação pública. Tens de ter pelo menos 18 anos para publicar uma ideia comunitária, juntar-te a uma ideia com participação visível, publicar uma atualização de organização ou responder publicamente. Não publiques em nome de alguém menor de 18 anos. Por defeito, a Kintrae usa uma confirmação por caixa de seleção e não pede documento de identificação, salvo se uma revisão específica de segurança ou legal mostrar que é necessária uma verificação mais forte.",
          ],
        },
        {
          id: "prohibited",
          title: "Regras de conteúdo",
          bullets: [
            "Não são permitidas ameaças, assédio, discriminação, exploração sexual, exposição de dados, fraude, usurpação de identidade ou instruções ilegais.",
            "Não são permitidos spam, malware, dados pessoais recolhidos em massa ou conteúdos destinados a manipular ou contornar a moderação.",
            "Não afirmes representar oficialmente uma organização sem poderes para o demonstrar.",
            "Respeita a privacidade e dignidade das pessoas, especialmente crianças e pessoas em situações vulneráveis.",
          ],
        },
        {
          id: "moderation",
          title: "Revisão e moderação",
          paragraphs: [
            "A Kintrae pode reter, editar, recusar, limitar ou remover conteúdos inexatos, perigosos, ilegais, fora do âmbito ou incompatíveis com estas regras. As decisões devem ser revistas por pessoas, registadas com um motivo e comunicadas com uma forma adequada de correção ou contestação. A rota pública de denúncia está disponível nesta secção legal.",
          ],
        },
        {
          id: "availability",
          title: "Disponibilidade e alterações",
          paragraphs: [
            "As funcionalidades podem mudar enquanto a Kintrae está em desenvolvimento. A Kintrae pode suspender o acesso quando necessário por segurança, moderação ou conformidade legal. Alterações materiais a estes termos devem ser publicadas com uma nova data de versão e, quando adequado, comunicadas às pessoas afetadas.",
          ],
        },
      ],
    },
    "legal-notice": {
      eyebrow: "Identidade legal",
      title: "Quem opera a Kintrae",
      description: "Identificação do prestador e contacto direto do serviço.",
      notice:
        "Esta página está intencionalmente marcada para completar. A assessoria jurídica portuguesa deve confirmar o nome legal, morada, email direto e identificadores de registo ou fiscais antes do lançamento.",
      version: "Versão 0.1 · 10 de setembro de 2026 · Dados de identidade pendentes",
      sections: [
        {
          id: "provider",
          title: "Dados do prestador",
          bullets: [
            "Nome legal: confirmação pendente.",
            "Morada física: confirmação pendente.",
            "Email direto para assuntos legais e de privacidade: confirmação pendente.",
            "Identificadores de registo e fiscais: confirmação pendente, quando aplicável.",
            "Encarregado de proteção de dados: não nomeado ou confirmado no repositório atual.",
          ],
        },
        {
          id: "service",
          title: "Descrição do serviço",
          paragraphs: [
            "A Kintrae é um diretório comunitário bilingue da Área Metropolitana de Lisboa. Publica registos revistos e aloja contribuições como ideias, respostas, afiliações, pedidos de representação e conteúdos multimédia.",
          ],
        },
        {
          id: "contact",
          title: "Contactos",
          paragraphs: [
            "Por agora, utiliza o contacto da equipa na página Sobre para uma mensagem geral. Um endereço legal e de privacidade verificado deve substituir este canal antes do lançamento público.",
          ],
        },
      ],
    },
    "data-rights": {
      eyebrow: "Direitos sobre os dados",
      title: "Pergunta pelos teus dados",
      description:
        "Um caminho prático para acesso, correção, eliminação, limitação, portabilidade, oposição e retirada de consentimento.",
      notice:
        "O email direto e o processo de verificação de identidade ainda requerem confirmação do responsável. Até lá, envia um pedido geral através da página Sobre e não incluas documentos de identificação na primeira mensagem.",
      version: "Versão 0.1 · 10 de setembro de 2026 · Fluxo para revisão jurídica",
      sections: [
        {
          id: "request",
          title: "O que incluir",
          bullets: [
            "O teu nome e o email ou identificador de conta associado ao pedido.",
            "O direito que queres exercer e os registos ou funcionalidades envolvidos.",
            "Contexto suficiente para localizar os dados sem enviar informação sensível desnecessária.",
            "Uma forma segura de responder a perguntas adicionais se for necessária verificação.",
          ],
        },
        {
          id: "process",
          title: "Como os pedidos devem ser tratados",
          paragraphs: [
            "A Kintrae deve acusar a receção, verificar a identidade de forma proporcional, procurar os sistemas e prestadores relevantes, responder dentro do prazo legal aplicável e explicar qualquer limitação ou recusa. Retirar o consentimento deve ser tão fácil como o dar.",
          ],
        },
        {
          id: "complaints",
          title: "Reclamações",
          paragraphs: [
            "Se considerares que o pedido não foi tratado corretamente, contacta o responsável ou endereço de privacidade verificado quando for publicado. Também podes contactar a CNPD.",
          ],
        },
      ],
    },
    cookies: {
      eyebrow: "Armazenamento e cookies",
      title: "O que o navegador guarda",
      description: "Um aviso breve sobre autenticação, idioma e pedidos externos.",
      notice:
        "A configuração final de cookies e consentimento deve ser revista face ao alojamento e à análise de produção. O repositório atual não evidencia rastreadores de análise nem cookies publicitários.",
      version: "Versão 0.1 · 10 de setembro de 2026 · Rever antes da produção",
      sections: [
        {
          id: "essential",
          title: "Armazenamento essencial",
          paragraphs: [
            "A Kintrae utiliza um cookie HTTP-only para recordar o idioma escolhido. A autenticação Supabase também utiliza cookies necessários para manter e renovar a sessão. Estes cookies são necessários para funcionalidades pedidas e não devem ser usados para publicidade ou rastreamento entre sites.",
          ],
        },
        {
          id: "external",
          title: "Pedidos externos",
          paragraphs: [
            "Mapas, pesquisa de moradas, limites geográficos, autenticação e emails podem envolver prestadores externos. Os seus servidores podem receber dados técnicos como IP, navegador, referenciador ou texto pesquisado. A lista final e os respetivos avisos devem ser fechados antes do lançamento.",
          ],
        },
        {
          id: "choices",
          title: "As tuas escolhas",
          paragraphs: [
            "Podes limpar o armazenamento ou bloquear pedidos não essenciais através do navegador. Bloquear o armazenamento essencial pode impedir o início de sessão ou outras funcionalidades.",
          ],
        },
      ],
    },
    reporting: {
      eyebrow: "Denúncia de conteúdo",
      title: "Denuncia uma preocupação legal ou de segurança",
      description:
        "Sinaliza conteúdos que possam ser ilegais, perigosos, inexatos ou prejudiciais.",
      notice:
        "Ainda é necessário um formulário de denúncia não autenticado para o lançamento. Até estar disponível, usa o contacto da página Sobre e inclui o URL exato, o motivo e um endereço seguro para resposta quando necessário.",
      version: "Versão 0.1 · 10 de setembro de 2026 · Fluxo de denúncia para revisão",
      sections: [
        {
          id: "report",
          title: "O que denunciar",
          bullets: [
            "O URL exato ou identificador do registo.",
            "Porque pode ser ilegal, perigoso, enganador ou violar direitos.",
            "Datas, contexto e ligações de apoio, quando disponíveis.",
            "Confirmação de boa-fé de que a informação é correta tanto quanto sabes.",
            "Contacto apenas quando for necessária resposta; não incluas dados pessoais desnecessários.",
          ],
        },
        {
          id: "decisions",
          title: "O que acontece depois",
          paragraphs: [
            "A Kintrae deve acusar a receção, avaliar a urgência, preservar provas relevantes, decidir se limita ou remove o conteúdo e comunicar um resultado fundamentado quando a lei e a segurança o permitirem. O fluxo final e os prazos precisam de aprovação jurídica e de moderação.",
          ],
        },
        {
          id: "urgent",
          title: "Perigo imediato",
          paragraphs: [
            "A Kintrae não é um serviço de emergência. Se alguém estiver em perigo imediato, contacta primeiro o serviço de emergência ou proteção adequado e denuncia o conteúdo à Kintrae quando for seguro.",
          ],
        },
      ],
    },
  },
};

export function LegalPage({ locale, page }: { locale: "en" | "pt"; page: LegalPageId }) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const current = copy[locale][page];

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{current.eyebrow}</p>
          <h1 className={styles.title}>{current.title}</h1>
          <p className={styles.description}>{current.description}</p>
          <p className={styles.notice}>{current.notice}</p>
          <p className={styles.version}>{current.version}</p>
        </header>
        <div className={styles.layout}>
          <nav
            className={styles.navigation}
            aria-label={locale === "pt" ? "Documentos legais" : "Legal documents"}
          >
            {navItems.map((item) => (
              <Link
                className={`${styles.navigationLink} ${item.id === page ? styles.navigationLinkActive : ""}`}
                key={item.id}
                to={localizedPath(`/legal/${item.id}`)}
                aria-current={item.id === page ? "page" : undefined}
              >
                {item.label[locale]}
              </Link>
            ))}
          </nav>
          <div className={styles.content}>
            {current.sections.map((section) => (
              <section className={styles.section} id={section.id} key={section.id}>
                <h2 className={styles.sectionTitle}>{section.title}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p className={styles.paragraph} key={paragraph}>
                    {paragraph}
                  </p>
                ))}
                {section.bullets ? (
                  <ul className={styles.list}>
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
            {page === "data-rights" ? (
              <p className={styles.paragraph}>
                <Link className={styles.inlineLink} to={localizedPath("/legal/data-rights/request")}>
                  {locale === "pt" ? "Abrir formulário de direitos sobre os dados" : "Open the data-rights request form"}
                </Link>
              </p>
            ) : null}
            <p className={styles.paragraph}>
              <Link className={styles.inlineLink} to={localizedPath("/about")}>
                {t("Contact Kintrae through About")}
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
