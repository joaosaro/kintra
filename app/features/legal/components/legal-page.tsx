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
  | "reporting"
  | "accessibility"
  | "outreach"
  | "editorial-standards";

type LegalSection = {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  link?: { to: string; label: string };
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
  { id: "accessibility", label: { en: "Accessibility", pt: "Acessibilidade" } },
  { id: "outreach", label: { en: "Community contact", pt: "Contacto comunitário" } },
  {
    id: "editorial-standards",
    label: { en: "Editorial standards", pt: "Critérios editoriais" },
  },
];

const copy: Record<"en" | "pt", Record<LegalPageId, LegalCopy>> = {
  en: {
    privacy: {
      eyebrow: "Privacy notice",
      title: "How Kintrae handles personal data",
      description:
        "A plain-language overview of the data used to operate a bilingual community directory.",
      notice:
        "Kintrae is live, but the controller's legal identity, physical address, direct contact, and registration or tax identifiers are not published yet. Until they are, use the data-rights request form for any question about your data.",
      version: "Version 0.5 · 28 December 2026 · Controller identity pending",
      sections: [
        {
          id: "project",
          title: "A civic, non-commercial project",
          paragraphs: [
            "Kintrae is a civic project that helps people find and take part in local communities. It is free to use, sells nothing and carries no advertising.",
          ],
        },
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
            "Contribution details such as organization information, contact details, source links, location choices, supporting notes, profile claims, and uploaded media.",
            "Community participation details such as ideas, replies, memberships, and personal affiliations. Organization connections, including approved representatives, are visible to anyone signed in to Kintrae. Signed-out visitors see only how many people are connected to an organization, never who they are.",
            "A proportionate age confirmation for public posting. Kintrae does not collect government ID for this check by default.",
            "Messages sent to the team and operational records needed to secure, moderate, troubleshoot, and improve the service.",
            "Technical data about errors and use, such as error reports, page-load timings, browser type, and cookieless page views.",
            "Public or third-party sources used to verify directory records, including public organization websites and contact pages.",
            "Contact details of community representatives, where we found them, the emails we exchange, your email choices, and whether you asked us to stop.",
          ],
        },
        {
          id: "purposes",
          title: "Purposes and lawful bases",
          paragraphs: [
            "Kintrae uses data to provide requested account and directory features, review and publish community records, handle ownership and safety reports, respond to contact requests, find and fix errors, measure overall use, protect users and the service, and meet legal obligations. The applicable basis may be performance of a requested service, legitimate interests, consent, or a legal obligation, depending on the feature and the final legal assessment. Special-category data is not requested as a requirement for ordinary directory use and must not be inferred or published without a documented lawful basis and appropriate safeguards.",
          ],
        },
        {
          id: "community-contact",
          title: "When we contact community representatives",
          paragraphs: [
            "Service messages are about your community's page: to check or correct its information, follow up on a submission or claim, or help you manage the profile. We rely on providing a service you asked for or, if you did not ask, on our legitimate interest in keeping the directory accurate. They contain no promotion.",
            "Optional invitations ask you to share your community's page, let members know they can show their connection, take part, or be featured on Kintrae's social media. They are always your choice.",
            "When we write to an organisation with its own legal personality, at the organisation's own address, we rely on our legitimate interest in making local communities known, and you can refuse at any time. We write to a person's own address, or to an informal group, with an optional invitation only if they agreed beforehand (consent).",
            "These legal bases are our current assessment and have not yet been confirmed by a Portuguese lawyer.",
          ],
        },
        {
          id: "email-choices",
          title: "Your email choices",
          paragraphs: [
            "If you have an account and represent a community, you choose in your profile settings whether to get profile reminders and invitations. This does not change messages about submissions, claims and corrections.",
            "Profile reminders are on by default. They only point out what is missing, based on our legitimate interest in an accurate directory, and you can switch them off.",
            "Invitations are off by default. We send them to you only if you switch them on (consent), and you can switch them off again.",
            "We keep a history of your choices. It is part of your data export and is deleted with your account.",
          ],
          link: { to: "/profile/settings", label: "Open profile settings" },
        },
        {
          id: "saying-no",
          title: "Saying no",
          paragraphs: [
            "You can stop optional invitations at any time, without giving a reason. Reply to an email one of us wrote to you, or use the data-rights request form. With an account, you can also switch invitations off in your profile settings.",
            "If you gave consent, you can withdraw it the same way. This does not affect what was done before.",
            "You can also object to other uses based on our legitimate interest, including messages about your community's page.",
          ],
          link: { to: "/legal/data-rights/request", label: "Open the data-rights request form" },
        },
        {
          id: "sharing",
          title: "Recipients and transfers",
          paragraphs: [
            "Kintrae uses these service providers: Vercel for hosting and page-view counts, Supabase for sign-in, database, and files, Resend for email (including sign-in codes), Google or Discord if you choose to sign in with them, OpenFreeMap and Cloudflare for map tiles, Photon and Nominatim for location search, PostHog for usage statistics and, if you allow it, session recording, and Sentry for error monitoring.",
            "Sentry receives error reports, server warnings, and a sample of performance measurements, stored in the European Union (Frankfurt). They can include your browser type, the address of a page that was not found, and, for some errors while you are signed in, your internal account number. Kintrae sets Sentry up not to collect names, email addresses, cookies, or form contents, not to store IP addresses, and not to record your screen.",
            "PostHog also stores its data in the European Union (Frankfurt). Resend stores email data in the United States. Kintrae is still confirming the contract terms, retention periods, and transfer safeguards of some providers.",
            "Emails we write by hand are sent one at a time from a kintrae.org address using Gmail (Google). Email sent to kintrae.org is routed by Cloudflare.",
          ],
        },
        {
          id: "retention",
          title: "Retention",
          paragraphs: [
            "Kintrae should keep each record only as long as needed for its stated purpose, safety, dispute handling, and any justified legal retention. The final retention schedule must cover accounts, submissions, claims, messages, reports, moderation records, logs, backups, and deleted-account content.",
            "If a community does not reply, we review or delete its contact details after six months. Refusals sent by email or through the form are kept only as the minimum record needed to respect them, for as long as it is needed.",
          ],
        },
        {
          id: "rights",
          title: "Your rights and complaints",
          paragraphs: [
            "Depending on the circumstances, you may request access, correction, deletion, restriction, portability, or object to processing. You may withdraw consent where processing relies on consent. Use the data-rights request form to send your request. You may also complain to the Portuguese data protection authority, CNPD.",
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
      version: "Version 0.2 · 28 December 2026 · Draft for legal review",
      sections: [
        {
          id: "service",
          title: "What Kintrae provides",
          paragraphs: [
            "Kintrae helps people discover community organizations, spaces, initiatives, and opportunities to participate. Directory records are reviewed editorial content, not guarantees, endorsements, or proof that an organization is safe, active, or officially represented.",
            "Kintrae is a civic, non-commercial project and is free to use.",
          ],
        },
        {
          id: "community-emails",
          title: "Emails about communities",
          paragraphs: [
            "If you submit, claim or manage a community, we may email you about that request or page. Accepting these terms is not consent to optional invitations. The community contact policy explains the difference and how to say no.",
          ],
          link: { to: "/legal/outreach", label: "Read the community contact policy" },
        },
        {
          id: "user-content",
          title: "Your content",
          paragraphs: [
            "Only submit information you are allowed to share. Do not upload images, names, logos, or documents without the necessary rights and permissions. Do not include private details, identity documents, passwords, medical information, or sensitive information about another person. You remain responsible for the accuracy and lawfulness of what you submit.",
          ],
        },
        {
          id: "photos",
          title: "Photos",
          paragraphs: [
            "Permission to show a photo in the directory does not allow Kintrae to use it in its own social media posts or other promotion. We ask you separately first. When someone shares a link to a community page, the preview may show the page's photo or logo.",
          ],
        },
        {
          id: "age",
          title: "Minimum age for public posting",
          paragraphs: [
            "Kintrae currently uses an adult-only model for public participation. You must be at least 18 to publish a community idea, join an idea, post an organizer update, or reply publicly. Do not post on behalf of someone under 18. Kintrae uses a checkbox confirmation by default and does not ask for government ID unless a specific safety or legal review shows a stronger check is necessary.",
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
        "Kintrae is live, but this page is incomplete. The provider's legal name, address, direct email, and applicable registration or tax identifiers are not published yet.",
      version: "Version 0.3 · 28 December 2026 · Identity details pending confirmation",
      sections: [
        {
          id: "purpose",
          title: "Who we are and why",
          paragraphs: [
            "Kintrae is currently a project operated by its product team. It is a civic project that helps people find and take part in local communities. It is free to use, sells nothing and has no commercial purpose. The provider details below will be published once confirmed.",
          ],
        },
        {
          id: "provider",
          title: "Provider details",
          bullets: [
            "Legal name: pending confirmation.",
            "Physical address: pending confirmation.",
            "Direct email for legal and privacy matters: pending confirmation.",
            "Registration and tax identifiers: pending confirmation, where applicable.",
            "Data protection officer: none appointed.",
          ],
        },
        {
          id: "service",
          title: "Service description",
          paragraphs: [
            "Kintrae is a bilingual Lisbon-area community directory and participation service. It publishes reviewed organization records and hosts user contributions such as community ideas, replies, affiliations, profile claims, and media submissions.",
          ],
        },
        {
          id: "contact",
          title: "Contact routes",
          paragraphs: [
            "Use the team contact route on the About page for a general message (you need to be signed in), and the data-rights request form for questions about your data. You can also reply to an email one of us wrote to you. A dedicated legal and privacy address is not available yet.",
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
        "Use the data-rights request form to open a tracked case. Do not include identity documents: if verification is needed, Kintrae will explain a proportionate next step.",
      version: "Version 0.2 · 23 September 2026 · Controller identity pending",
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
            "Kintrae records receipt, a one-month target, case ownership, proportionate identity verification, case notes, and a reasoned outcome. Requests cover the relevant systems and processors, with third-party data protected where necessary. Requests to withdraw consent should be as easy as the original disclosure.",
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
        "A short notice about sign-in, preferences, usage statistics, and session recording.",
      notice:
        "Kintrae counts page views and a few actions without cookies. It records visits only if you allow it. It does not use advertising or cross-site tracking, and a release check blocks known trackers until a separate consent and vendor assessment is completed.",
      version: "Version 0.5 · 28 December 2026",
      sections: [
        {
          id: "essential",
          title: "Essential storage",
          bullets: [
            "kintrae_locale — Kintrae; remembers your language for one year; strictly necessary for the language choice you request.",
            "sb-<project>-auth-token (sometimes split into numbered cookies) — Supabase; maintains and refreshes a signed-in session for up to 400 days, or until sign-out; strictly necessary when you choose to sign in.",
            "kintra.discovery.locationFilter.v2 — Kintrae local storage; remembers your last discovery area until you clear browser data; a user-requested preference and not used for tracking.",
            "kintrae:discovery-intro:v1 — Kintrae local storage; remembers that you dismissed the discovery introduction until you clear browser data; a user-requested interface preference.",
            "kintrae:profile-nudge:v1 — Kintrae local storage; remembers that you closed the tip about your name and picture until you clear browser data; a user-requested interface preference.",
            "kintrae:join-prompt:v1 — Kintrae local storage; remembers that you closed the invitation to create an account until you clear browser data; a user-requested interface preference.",
            "kintrae:replay-choice:v1 — Kintrae local storage; remembers whether you allowed session recording until you change your answer or clear browser data; needed to respect your choice.",
          ],
        },
        {
          id: "recording",
          title: "Session recording",
          paragraphs: [
            "If you choose Allow, PostHog records the pages you see, your clicks, and your scrolling, so we can find what is confusing and fix it. Recording covers every page, including account pages. The basis is your consent, and Kintrae works the same if you say no.",
            "What you type is hidden, and so are the emails, member names, private messages, and unpublished details shown on the page. Recordings are stored in the EU, kept for 30 days, and not linked to your account.",
            "To change your answer, select Recording choice at the bottom of any page. Recording stops as soon as you choose No thanks.",
          ],
        },
        {
          id: "external",
          title: "External requests",
          paragraphs: [
            "Map tiles use OpenFreeMap and Cloudflare. Address and boundary searches pass through Kintrae to Photon or OpenStreetMap Nominatim, which receive the search text but not your browser's network address. Sign-in and data hosting use Supabase. Email sign-in codes are sent through Resend, and Google or Discord OAuth is used when you choose it. Do not enter a confidential address in location search.",
            "Vercel Web Analytics and PostHog count page views, and PostHog also counts a few actions, such as sharing an organization or signing in. Sentry receives error reports and a sample of performance measurements. None of them stores anything in your browser, and Kintrae sets them up not to collect your name or email address.",
          ],
        },
        {
          id: "choices",
          title: "Your choices",
          paragraphs: [
            "You can clear the saved preferences in your browser without losing your account or public access. If you clear your recording choice, we will ask again. Blocking authentication cookies prevents sign-in.",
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
        "Use the notice-and-action form to report a specific item. No account is required; include the exact URL, your reason, and a safe reply address for follow-up.",
      version: "Version 0.2 · 23 September 2026",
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
    accessibility: {
      eyebrow: "Accessibility",
      title: "Accessibility scope and feedback",
      description:
        "How Kintrae treats accessibility for the current free civic directory and when the scope should be reviewed.",
      notice:
        "Kintrae should be usable by keyboard and screen-reader users even where Portuguese accessibility-law scope is still being confirmed. Use the About contact form to report an access barrier.",
      version: "Version 0.1 · 23 September 2026",
      sections: [
        {
          id: "scope",
          title: "Current scope",
          paragraphs: [
            "Kintrae is currently a free civic directory without ticketing, paid membership, donations as a consumer transaction, or another online transaction flow. The current product assessment is that Decree-Law 82/2022 should be reassessed before any such service is added.",
          ],
        },
        {
          id: "practice",
          title: "Product standard",
          bullets: [
            "Core journeys should work with keyboard navigation and visible focus.",
            "Forms, moderation flows, reporting, and data-rights routes should use meaningful labels and recoverable errors.",
            "Map-based discovery should keep list and text alternatives available for people who cannot use the map comfortably.",
            "Motion should respect reduced-motion preferences where animation is not essential.",
            "Manual accessibility checks should be recorded before public launch and after material changes.",
          ],
        },
        {
          id: "feedback",
          title: "Feedback path",
          paragraphs: [
            "If a page, form, map interaction, or document is difficult to use, contact Kintrae through the About page. Include the page URL, what you were trying to do, the barrier you found, and any assistive technology or browser details you are comfortable sharing.",
          ],
        },
      ],
    },
    outreach: {
      eyebrow: "Community contact",
      title: "Community contact policy",
      description: "Why Kintrae may email community representatives, and how you stay in control.",
      notice:
        "If you represent a community, we may email you about its page. You can refuse optional messages at any time.",
      version: "Version 0.3 · 28 December 2026",
      sections: [
        {
          id: "why",
          title: "Why you might hear from us",
          paragraphs: [
            "Kintrae is a free, civic, non-commercial directory of local communities. We may write to keep community pages accurate and to invite communities to take part.",
          ],
        },
        {
          id: "service",
          title: "Service messages",
          paragraphs: [
            "These are about your community's page: checking or correcting information, following up on a submission or claim, or helping you manage the profile. They contain no promotion.",
          ],
        },
        {
          id: "invitations",
          title: "Optional invitations",
          paragraphs: ["These are invitations you are free to ignore or refuse, for example to:"],
          bullets: [
            "share your community's page;",
            "let members know they can show their connection (each person decides; signed-in people can see it);",
            "take part in Kintrae;",
            "be featured on Kintrae's social media.",
          ],
        },
        {
          id: "email-choices",
          title: "Your email choices",
          paragraphs: [
            "If you have an account and represent a community, you choose in your profile settings whether to get profile reminders and invitations. This does not change messages about submissions, claims and corrections.",
            "Profile reminders are on by default. They only point out what is missing on the page, and you can switch them off.",
            "Invitations are off by default. We send them to you only if you switch them on.",
          ],
          link: { to: "/profile/settings", label: "Open profile settings" },
        },
        {
          id: "addresses",
          title: "Organisation and personal addresses",
          paragraphs: [
            "We may send an optional invitation to an organisation with its own legal personality, at the organisation's own address, unless it has refused.",
            "A person's own or named address, or an informal group without legal personality, receives optional invitations only with consent given beforehand. When we are unsure, we treat the address as personal.",
            "Being non-commercial does not by itself remove the need for consent. These rules reflect our current assessment and have not yet been confirmed by a Portuguese lawyer.",
          ],
        },
        {
          id: "message",
          title: "What every email includes",
          paragraphs: ["We write to each recipient individually."],
          bullets: [
            "Who is writing and why.",
            "How to ask us to stop.",
            "No sensitive information or hidden locations.",
          ],
        },
        {
          id: "saying-no",
          title: "Saying no",
          paragraphs: [
            "Reply to an email one of us wrote to you, or use the data-rights request form. With an account, you can also switch invitations off in your profile settings. It is free, you do not need to give a reason, and it does not affect how your community is listed.",
            "After you refuse optional invitations, we may still send service messages about a profile you manage.",
            "Refusals sent by email or through the form are kept only as the minimum record needed to respect them. If a community does not reply, we review or delete its contact details after six months.",
          ],
          link: {
            to: "/legal/data-rights/request",
            label: "Ask us to stop through the data-rights request form",
          },
        },
        {
          id: "photos",
          title: "Photos and social media",
          paragraphs: [
            "Before featuring your community on Kintrae's social media, we ask you separately, including which photos we may use. A photo in the directory is not permission to use it in our posts or other promotion. When someone shares a link to a community page, the preview may show the page's photo or logo.",
          ],
        },
      ],
    },
    "editorial-standards": {
      eyebrow: "Editorial standards",
      title: "Sensitive classification standards",
      description:
        "Rules for political, religious, and other reputation-sensitive labels in the public directory.",
      notice:
        "Kintrae should avoid sensitive labels unless there is a clear public source, a useful directory purpose, and a correction path.",
      version: "Version 0.1 · 23 September 2026",
      sections: [
        {
          id: "evidence",
          title: "Evidence required",
          bullets: [
            "Prefer a primary source from the organization. If none exists, use two reliable public sources before adding a sensitive label.",
            "Record the source, date checked, reviewer, wording, and next review date in moderation notes.",
            "Do not infer a political or religious label from audience, members, location, funders, or general civic activity alone.",
            "Use “not assessed” or no label when evidence is weak or the label would not help public discovery.",
          ],
        },
        {
          id: "wording",
          title: "Public wording",
          bullets: [
            "Use neutral wording that distinguishes verified facts from uncertainty.",
            "Do not use labels as endorsements, warnings, rankings, or personality judgments.",
            "Avoid left/right or partisan labels unless the organization uses them itself or the public record is clear.",
            "Do not publish internal sensitivity notes or private moderation reasoning.",
          ],
        },
        {
          id: "correction",
          title: "Correction and disputes",
          paragraphs: [
            "Organizations and affected people can use the About contact route or legal notice route to ask for correction. Plausibly harmful disputed labels should be hidden or softened while a curator reviews the evidence. Small-count and re-identification risks should be checked before publishing named lists or membership signals around sensitive organizations.",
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
        "A Kintrae já está disponível ao público, mas a identidade legal do responsável, a morada física, o contacto direto e os identificadores de registo ou fiscais ainda não estão publicados. Até lá, utilize o formulário de direitos sobre os dados para qualquer questão sobre os seus dados.",
      version: "Versão 0.5 · 28 de dezembro de 2026 · Identidade do responsável pendente",
      sections: [
        {
          id: "project",
          title: "Um projeto cívico e não comercial",
          paragraphs: [
            "A Kintrae é um projeto cívico que ajuda as pessoas a descobrir comunidades locais e a participar nelas. É de utilização gratuita, não vende nada e não tem publicidade.",
          ],
        },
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
            "Dados de participação comunitária, como ideias, respostas, membros e afiliações pessoais. As ligações a organizações, incluindo representantes aprovados, são visíveis a qualquer pessoa com sessão iniciada no Kintrae. Quem não tem sessão iniciada vê apenas quantas pessoas estão ligadas a uma organização, nunca quem são.",
            "Uma confirmação proporcional de idade para publicação pública. A Kintrae não recolhe documento de identificação para esta verificação por defeito.",
            "Mensagens enviadas à equipa e registos operacionais necessários para segurança, moderação, suporte e melhoria do serviço.",
            "Dados técnicos sobre erros e utilização, como relatórios de erros, tempos de carregamento, tipo de navegador e visualizações de página sem cookies.",
            "Fontes públicas ou de terceiros usadas para verificar registos do diretório, incluindo sites e páginas de contacto de organizações.",
            "Contactos de representantes de comunidades, onde os encontrámos, os emails trocados, as suas escolhas de email e se nos pediu para parar.",
          ],
        },
        {
          id: "purposes",
          title: "Finalidades e bases legais",
          paragraphs: [
            "A Kintrae utiliza dados para disponibilizar funcionalidades de conta e diretório, rever e publicar registos, tratar pedidos de representação e denúncias, responder a contactos, encontrar e corrigir erros, medir a utilização geral, proteger pessoas e cumprir obrigações legais. A base aplicável pode ser a execução de um serviço pedido, interesses legítimos, consentimento ou obrigação legal, consoante a funcionalidade e a avaliação jurídica final. Dados de categorias especiais não são necessários para o uso normal do diretório e não devem ser inferidos ou publicados sem base legal documentada e salvaguardas adequadas.",
          ],
        },
        {
          id: "community-contact",
          title: "Quando contactamos representantes de comunidades",
          paragraphs: [
            "As mensagens de serviço são sobre a página da sua comunidade: para confirmar ou corrigir a informação, dar seguimento a uma proposta ou a um pedido de representação, ou ajudar a gerir o perfil. Baseamo-nos na prestação de um serviço que pediu ou, se não o pediu, no nosso interesse legítimo em manter o diretório correto. Não incluem promoção.",
            "Os convites opcionais propõem partilhar a página da comunidade, dar a conhecer aos membros que podem indicar a sua ligação, participar ou ter a comunidade divulgada nas redes sociais da Kintrae. A decisão é sempre sua.",
            "Quando escrevemos a uma organização com personalidade jurídica, para o endereço da própria organização, baseamo-nos no nosso interesse legítimo em dar a conhecer comunidades locais, e pode recusar a qualquer momento. Só enviamos um convite opcional para o endereço de uma pessoa, ou a um grupo informal, se tiver havido aceitação prévia (consentimento).",
            "Estas bases legais correspondem à nossa avaliação atual e ainda não foram confirmadas por um jurista português.",
          ],
        },
        {
          id: "email-choices",
          title: "As suas escolhas de email",
          paragraphs: [
            "Se tem conta e representa uma comunidade, escolhe nas definições do perfil se quer receber lembretes sobre o perfil e convites. Isto não altera as mensagens sobre propostas, pedidos de representação e correções.",
            "Os lembretes sobre o perfil estão ativos por defeito. Apenas indicam o que falta, com base no nosso interesse legítimo em manter o diretório correto, e pode desligá-los.",
            "Os convites estão desligados por defeito. Só os enviamos se os ativar (consentimento), e pode voltar a desligá-los.",
            "Guardamos o histórico das suas escolhas. Faz parte da exportação dos seus dados e é eliminado com a conta.",
          ],
          link: { to: "/profile/settings", label: "Abrir as definições do perfil" },
        },
        {
          id: "saying-no",
          title: "Recusar contactos",
          paragraphs: [
            "Pode parar os convites opcionais a qualquer momento, sem ter de justificar. Responda a um email que lhe tenhamos escrito ou use o formulário de direitos sobre os dados. Com conta, também pode desligar os convites nas definições do perfil.",
            "Se deu consentimento, pode retirá-lo da mesma forma. Isto não afeta o que foi feito antes.",
            "Também se pode opor a outras utilizações baseadas no nosso interesse legítimo, incluindo mensagens sobre a página da sua comunidade.",
          ],
          link: {
            to: "/legal/data-rights/request",
            label: "Abrir formulário de direitos sobre os dados",
          },
        },
        {
          id: "sharing",
          title: "Destinatários e transferências",
          paragraphs: [
            "A Kintrae usa estes prestadores: Vercel para alojamento e contagem de visualizações de página, Supabase para início de sessão, base de dados e ficheiros, Resend para email (incluindo os códigos de acesso), Google ou Discord se escolher iniciar sessão com eles, OpenFreeMap e Cloudflare para os mapas, Photon e Nominatim para a pesquisa de locais, PostHog para estatísticas de utilização e, se o permitir, gravação de sessões, e Sentry para monitorização de erros.",
            "O Sentry recebe relatórios de erros, avisos do servidor e uma amostra de medições de desempenho, guardados na União Europeia (Frankfurt). Podem incluir o tipo de navegador, o endereço de uma página que não foi encontrada e, em alguns erros com sessão iniciada, o número interno da sua conta. A Kintrae configura o Sentry para não recolher nomes, emails, cookies nem o conteúdo de formulários, não guardar endereços IP e não gravar o ecrã.",
            "O PostHog também guarda os dados na União Europeia (Frankfurt). A Resend guarda os dados de email nos Estados Unidos. A Kintrae ainda está a confirmar os termos contratuais, os prazos de conservação e as salvaguardas de transferência de alguns prestadores.",
            "Os emails que escrevemos manualmente são enviados um a um, a partir de um endereço kintrae.org, através do Gmail (Google). Os emails enviados para kintrae.org são encaminhados pela Cloudflare.",
          ],
        },
        {
          id: "retention",
          title: "Conservação",
          paragraphs: [
            "A Kintrae deve conservar cada registo apenas durante o tempo necessário para a finalidade, segurança, resolução de litígios e conservação legal justificada. O prazo final deve abranger contas, contribuições, pedidos, mensagens, denúncias, moderação, registos técnicos, cópias de segurança e conteúdos de contas eliminadas.",
            "Se uma comunidade não responder, revemos ou eliminamos os contactos ao fim de seis meses. As recusas enviadas por email ou pelo formulário ficam apenas no registo mínimo necessário para as respeitar, enquanto for preciso.",
          ],
        },
        {
          id: "rights",
          title: "Direitos e reclamações",
          paragraphs: [
            "Consoante o caso, pode pedir acesso, retificação, eliminação, limitação, portabilidade ou opor-se ao tratamento. Pode retirar o consentimento quando o tratamento depender dele. Utilize o formulário de direitos sobre os dados para enviar o seu pedido. Pode também apresentar reclamação à CNPD.",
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
      version: "Versão 0.2 · 28 de dezembro de 2026 · Rascunho para revisão jurídica",
      sections: [
        {
          id: "service",
          title: "O que a Kintrae disponibiliza",
          paragraphs: [
            "A Kintrae ajuda a descobrir organizações, espaços, iniciativas e oportunidades comunitárias. Os registos são conteúdo editorial revisto, não garantias, recomendações ou prova de que uma organização é segura, ativa ou oficialmente representada.",
            "A Kintrae é um projeto cívico, não comercial, e de utilização gratuita.",
          ],
        },
        {
          id: "community-emails",
          title: "Emails sobre comunidades",
          paragraphs: [
            "Se propuseres, pedires para representar ou gerires uma comunidade, podemos enviar-te emails sobre esse pedido ou essa página. Aceitar estes termos não significa consentir em receber convites opcionais. A política de contacto comunitário explica a diferença e como recusar.",
          ],
          link: { to: "/legal/outreach", label: "Ler a política de contacto comunitário" },
        },
        {
          id: "user-content",
          title: "Os teus conteúdos",
          paragraphs: [
            "Envia apenas informação que podes partilhar. Não carregues imagens, nomes, logótipos ou documentos sem os direitos e permissões necessários. Não incluas dados privados, documentos de identificação, palavras-passe, informação médica ou dados sensíveis de outra pessoa. És responsável pela exatidão e legalidade do que submetes.",
          ],
        },
        {
          id: "photos",
          title: "Fotografias",
          paragraphs: [
            "A autorização para mostrar uma fotografia no diretório não permite que a Kintrae a use em publicações próprias nas redes sociais ou noutra divulgação. Antes disso, pedimos autorização em separado. Quando alguém partilha a ligação para a página de uma comunidade, a pré-visualização pode mostrar a fotografia ou o logótipo da página.",
          ],
        },
        {
          id: "age",
          title: "Idade mínima para publicação pública",
          paragraphs: [
            "A Kintrae usa atualmente um modelo apenas para adultos na participação pública. Tens de ter pelo menos 18 anos para publicar uma ideia comunitária, juntar-te a uma ideia, publicar uma atualização de organização ou responder publicamente. Não publiques em nome de alguém menor de 18 anos. Por defeito, a Kintrae usa uma confirmação por caixa de seleção e não pede documento de identificação, salvo se uma revisão específica de segurança ou legal mostrar que é necessária uma verificação mais forte.",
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
        "A Kintrae já está disponível ao público, mas esta página está incompleta. O nome legal, a morada, o email direto e os identificadores de registo ou fiscais do prestador ainda não estão publicados.",
      version: "Versão 0.3 · 28 de dezembro de 2026 · Dados de identidade pendentes",
      sections: [
        {
          id: "purpose",
          title: "Quem somos e porquê",
          paragraphs: [
            "A Kintrae é atualmente um projeto desenvolvido pela sua equipa de produto. É um projeto cívico que ajuda as pessoas a descobrir comunidades locais e a participar nelas. É de utilização gratuita, não vende nada e não tem fins comerciais. Os dados do prestador indicados abaixo serão publicados depois de confirmados.",
          ],
        },
        {
          id: "provider",
          title: "Dados do prestador",
          bullets: [
            "Nome legal: confirmação pendente.",
            "Morada física: confirmação pendente.",
            "Email direto para assuntos legais e de privacidade: confirmação pendente.",
            "Identificadores de registo e fiscais: confirmação pendente, quando aplicável.",
            "Encarregado de proteção de dados: não nomeado.",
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
            "Para uma mensagem geral, utiliza o contacto da equipa na página Sobre (é preciso iniciar sessão). Para questões sobre os teus dados, usa o formulário de direitos sobre os dados. Também podes responder a um email que te tenhamos escrito. Ainda não existe um endereço próprio para assuntos legais e de privacidade.",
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
        "Usa o formulário de direitos sobre os dados para abrir um processo acompanhado. Não incluas documentos de identificação: se for necessário verificar a identidade, a Kintrae explicará um passo proporcional.",
      version: "Versão 0.2 · 23 de setembro de 2026 · Identidade do responsável pendente",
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
            "A Kintrae regista a receção, o prazo indicativo de um mês, o responsável pelo processo, a verificação proporcional da identidade, as notas e uma decisão fundamentada. O pedido abrange os sistemas e prestadores relevantes, protegendo dados de terceiros quando necessário. Retirar o consentimento deve ser tão fácil como o dar.",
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
      description:
        "Um aviso breve sobre início de sessão, preferências, estatísticas de utilização e gravação de sessões.",
      notice:
        "A Kintrae conta visualizações de página e algumas ações sem usar cookies. Só grava visitas se o permitires. Não utiliza publicidade nem rastreamento entre sites, e uma verificação de lançamento bloqueia rastreadores conhecidos até existir uma avaliação própria de consentimento e prestadores.",
      version: "Versão 0.5 · 28 de dezembro de 2026",
      sections: [
        {
          id: "essential",
          title: "Armazenamento essencial",
          bullets: [
            "kintrae_locale — Kintrae; recorda o idioma durante um ano; estritamente necessário para respeitar a escolha de idioma.",
            "sb-<project>-auth-token (por vezes dividido em cookies numerados) — Supabase; mantém e renova a sessão iniciada por até 400 dias, ou até terminares a sessão; estritamente necessário quando escolhes iniciar sessão.",
            "kintra.discovery.locationFilter.v2 — armazenamento local da Kintrae; recorda a última área de pesquisa até limpares os dados do navegador; preferência pedida por ti, não usada para rastreamento.",
            "kintrae:discovery-intro:v1 — armazenamento local da Kintrae; recorda que fechaste a introdução à pesquisa até limpares os dados do navegador; preferência de interface pedida por ti.",
            "kintrae:profile-nudge:v1 — armazenamento local da Kintrae; recorda que fechaste a sugestão sobre o teu nome e fotografia até limpares os dados do navegador; preferência de interface pedida por ti.",
            "kintrae:join-prompt:v1 — armazenamento local da Kintrae; recorda que fechaste o convite para criar conta até limpares os dados do navegador; preferência de interface pedida por ti.",
            "kintrae:replay-choice:v1 — armazenamento local da Kintrae; recorda se permitiste a gravação de sessões até mudares a resposta ou limpares os dados do navegador; necessário para respeitar a tua escolha.",
          ],
        },
        {
          id: "recording",
          title: "Gravação de sessões",
          paragraphs: [
            "Se escolheres Permitir, o PostHog grava as páginas que vês, os teus cliques e o deslocamento na página, para percebermos o que causa confusão e o corrigirmos. A gravação abrange todas as páginas, incluindo as da conta. A base legal é o teu consentimento, e a Kintrae funciona da mesma forma se não permitires.",
            "O que escreves fica oculto, tal como os emails, nomes de membros, mensagens privadas e dados não publicados que aparecem na página. As gravações são guardadas na UE durante 30 dias e não são associadas à tua conta.",
            "Para mudares a resposta, seleciona Escolha de gravação no fundo de qualquer página. A gravação para assim que escolhes Não permitir.",
          ],
        },
        {
          id: "external",
          title: "Pedidos externos",
          paragraphs: [
            "Os mapas usam OpenFreeMap e Cloudflare. As pesquisas de morada e limites geográficos passam pela Kintrae para o Photon ou OpenStreetMap Nominatim, que recebem o texto pesquisado mas não o endereço de rede do teu navegador. O início de sessão e o alojamento de dados usam Supabase. Os códigos de acesso por email são enviados através da Resend, e Google ou Discord OAuth são usados quando os escolhes. Não introduzas uma morada confidencial na pesquisa.",
            "O Vercel Web Analytics e o PostHog contam visualizações de página, e o PostHog conta também algumas ações, como partilhar uma organização ou iniciar sessão. O Sentry recebe relatórios de erros e uma amostra de medições de desempenho. Nenhum deles guarda dados no teu navegador, e a Kintrae configura-os para não recolherem o teu nome nem o teu email.",
          ],
        },
        {
          id: "choices",
          title: "As tuas escolhas",
          paragraphs: [
            "Podes limpar as preferências guardadas no navegador sem perder a conta nem o acesso público. Se limpares a escolha de gravação, voltamos a perguntar. Bloquear os cookies de autenticação impede o início de sessão.",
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
        "Usa o formulário de denúncia e ação para comunicar um item específico. Não precisas de conta; inclui o URL exato, o motivo e um endereço seguro para resposta.",
      version: "Versão 0.2 · 23 de setembro de 2026",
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
    accessibility: {
      eyebrow: "Acessibilidade",
      title: "Âmbito de acessibilidade e feedback",
      description:
        "Como a Kintrae trata a acessibilidade no diretório cívico gratuito atual e quando o âmbito deve ser revisto.",
      notice:
        "A Kintrae deve ser utilizável por teclado e leitores de ecrã mesmo enquanto o enquadramento jurídico português é confirmado. Usa o contacto da página Sobre para comunicar uma barreira de acesso.",
      version: "Versão 0.1 · 23 de setembro de 2026",
      sections: [
        {
          id: "scope",
          title: "Âmbito atual",
          paragraphs: [
            "A Kintrae é atualmente um diretório cívico gratuito, sem bilheteira, quotas pagas, donativos como transação de consumo ou outro fluxo transacional online. A avaliação atual é que o Decreto-Lei 82/2022 deve ser reavaliado antes de acrescentar algum desses serviços.",
          ],
        },
        {
          id: "practice",
          title: "Padrão de produto",
          bullets: [
            "Os percursos principais devem funcionar com navegação por teclado e foco visível.",
            "Formulários, moderação, denúncias e pedidos de direitos sobre os dados devem ter rótulos claros e erros recuperáveis.",
            "A descoberta por mapa deve manter alternativas em lista e texto para quem não consegue usar o mapa confortavelmente.",
            "O movimento deve respeitar preferências de movimento reduzido quando a animação não é essencial.",
            "Verificações manuais de acessibilidade devem ser registadas antes do lançamento público e depois de alterações materiais.",
          ],
        },
        {
          id: "feedback",
          title: "Canal de feedback",
          paragraphs: [
            "Se uma página, formulário, interação de mapa ou documento for difícil de usar, contacta a Kintrae através da página Sobre. Inclui o URL, o que tentavas fazer, a barreira encontrada e, se quiseres, detalhes sobre tecnologia de apoio ou navegador.",
          ],
        },
      ],
    },
    outreach: {
      eyebrow: "Contacto comunitário",
      title: "Política de contacto comunitário",
      description:
        "Porque é que a Kintrae pode enviar emails a representantes de comunidades e como decides o que queres receber.",
      notice:
        "Se representas uma comunidade, podemos enviar-te um email sobre a página dela. Podes recusar mensagens opcionais a qualquer momento.",
      version: "Versão 0.3 · 28 de dezembro de 2026",
      sections: [
        {
          id: "why",
          title: "Porque podes receber um contacto nosso",
          paragraphs: [
            "A Kintrae é um diretório cívico, gratuito e não comercial de comunidades locais. Podemos escrever para manter as páginas das comunidades corretas e para convidar comunidades a participar.",
          ],
        },
        {
          id: "service",
          title: "Mensagens de serviço",
          paragraphs: [
            "São sobre a página da tua comunidade: confirmar ou corrigir informação, dar seguimento a uma proposta ou a um pedido de representação, ou ajudar-te a gerir o perfil. Não incluem promoção.",
          ],
        },
        {
          id: "invitations",
          title: "Convites opcionais",
          paragraphs: ["São convites que podes ignorar ou recusar, por exemplo para:"],
          bullets: [
            "partilhar a página da tua comunidade;",
            "dar a conhecer aos membros que podem indicar a sua ligação (cada pessoa decide; quem tem sessão iniciada pode vê-la);",
            "participar na Kintrae;",
            "ter a comunidade divulgada nas redes sociais da Kintrae.",
          ],
        },
        {
          id: "email-choices",
          title: "As tuas escolhas de email",
          paragraphs: [
            "Se tens conta e representas uma comunidade, escolhes nas definições do perfil se queres receber lembretes sobre o perfil e convites. Isto não altera as mensagens sobre propostas, pedidos de representação e correções.",
            "Os lembretes sobre o perfil estão ativos por defeito. Apenas indicam o que falta na página, e podes desligá-los.",
            "Os convites estão desligados por defeito. Só os enviamos se os ativares.",
          ],
          link: { to: "/profile/settings", label: "Abrir as definições do perfil" },
        },
        {
          id: "addresses",
          title: "Endereços de organizações e pessoais",
          paragraphs: [
            "Podemos enviar um convite opcional a uma organização com personalidade jurídica, para o endereço da própria organização, salvo se esta tiver recusado.",
            "O endereço pessoal ou nominativo de alguém, ou um grupo informal sem personalidade jurídica, só recebe convites opcionais com consentimento prévio. Em caso de dúvida, tratamos o endereço como pessoal.",
            "O facto de o projeto não ser comercial não dispensa, por si só, o consentimento. Estas regras refletem a nossa avaliação atual e ainda não foram confirmadas por um jurista português.",
          ],
        },
        {
          id: "message",
          title: "O que tem cada email",
          paragraphs: ["Escrevemos a cada destinatário individualmente."],
          bullets: [
            "Quem escreve e porquê.",
            "Como pedir para pararmos.",
            "Sem informação sensível nem localizações ocultas.",
          ],
        },
        {
          id: "saying-no",
          title: "Recusar contactos",
          paragraphs: [
            "Responde a um email que te tenhamos escrito ou usa o formulário de direitos sobre os dados. Com conta, também podes desligar os convites nas definições do teu perfil. É gratuito, não precisas de justificar e não afeta a forma como a tua comunidade aparece no diretório.",
            "Depois de recusares convites opcionais, podemos continuar a enviar mensagens de serviço sobre um perfil que geres.",
            "As recusas enviadas por email ou pelo formulário ficam apenas no registo mínimo necessário para as respeitar. Se uma comunidade não responder, revemos ou eliminamos os contactos ao fim de seis meses.",
          ],
          link: {
            to: "/legal/data-rights/request",
            label: "Pede-nos para parar através do formulário de direitos sobre os dados",
          },
        },
        {
          id: "photos",
          title: "Fotografias e redes sociais",
          paragraphs: [
            "Antes de divulgar a tua comunidade nas redes sociais da Kintrae, pedimos-te autorização em separado, incluindo que fotografias podemos usar. Uma fotografia no diretório não é uma autorização para a usarmos nas nossas publicações ou noutra divulgação. Quando alguém partilha a ligação para a página de uma comunidade, a pré-visualização pode mostrar a fotografia ou o logótipo da página.",
          ],
        },
      ],
    },
    "editorial-standards": {
      eyebrow: "Critérios editoriais",
      title: "Critérios para classificações sensíveis",
      description:
        "Regras para referências políticas, religiosas e outras etiquetas sensíveis de reputação no diretório público.",
      notice:
        "A Kintrae deve evitar etiquetas sensíveis salvo quando exista uma fonte pública clara, uma finalidade útil para o diretório e um caminho de correção.",
      version: "Versão 0.1 · 23 de setembro de 2026",
      sections: [
        {
          id: "evidence",
          title: "Prova necessária",
          bullets: [
            "Prefere uma fonte primária da organização. Se não existir, usa duas fontes públicas fiáveis antes de adicionar uma etiqueta sensível.",
            "Regista a fonte, data de consulta, revisor, formulação e próxima data de revisão nas notas de moderação.",
            "Não deduzas uma etiqueta política ou religiosa a partir do público, membros, localização, financiadores ou atividade cívica geral.",
            "Usa “não avaliado” ou nenhuma etiqueta quando a prova é fraca ou a etiqueta não ajuda a descoberta pública.",
          ],
        },
        {
          id: "wording",
          title: "Formulação pública",
          bullets: [
            "Usa linguagem neutra que distingue factos verificados de incerteza.",
            "Não uses etiquetas como recomendações, avisos, rankings ou juízos sobre personalidade.",
            "Evita etiquetas esquerda/direita ou partidárias salvo se a própria organização as usar ou se o registo público for claro.",
            "Não publiques notas internas de sensibilidade nem raciocínio privado de moderação.",
          ],
        },
        {
          id: "correction",
          title: "Correção e disputas",
          paragraphs: [
            "Organizações e pessoas afetadas podem usar o contacto da página Sobre ou a rota de denúncia legal para pedir correção. Etiquetas disputadas que possam causar dano devem ser ocultadas ou suavizadas enquanto um curador revê a prova. Riscos de contagem pequena e reidentificação devem ser verificados antes de publicar listas nominativas ou sinais de participação em organizações sensíveis.",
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
                {section.link ? (
                  <p className={styles.paragraph}>
                    <Link className={styles.inlineLink} to={localizedPath(section.link.to)}>
                      {section.link.label}
                    </Link>
                  </p>
                ) : null}
              </section>
            ))}
            {page === "data-rights" ? (
              <p className={styles.paragraph}>
                <Link
                  className={styles.inlineLink}
                  to={localizedPath("/legal/data-rights/request")}
                >
                  {locale === "pt"
                    ? "Abrir formulário de direitos sobre os dados"
                    : "Open the data-rights request form"}
                </Link>
              </p>
            ) : null}
            {page === "reporting" ? (
              <p className={styles.paragraph}>
                <Link className={styles.inlineLink} to={localizedPath("/legal/report")}>
                  {locale === "pt"
                    ? "Abrir formulário de denúncia e ação"
                    : "Open the notice-and-action form"}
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
