import { data, Form, Link } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Button } from "~/components/ui/button";
import { Field, Select, TextArea, TextInput } from "~/components/ui/field";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import { submitLegalNotice } from "~/lib/legal/notices.server";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import * as styles from "./legal.css";

import type { Route } from "./+types/legal.report";

const copy = {
  en: {
    back: "Legal information",
    email: "Your email",
    emailHint: "We use this only to follow up on this report.",
    explanation: "What is allegedly illegal or rights-infringing?",
    goodFaith: "I’ve shared what I know honestly and accurately.",
    ground: "Law or right involved",
    groundHint: "Optional. Name it if you know it; a legal citation is not required.",
    kinds: {
      copyright: "Copyright",
      illegal_content: "Illegal content",
      image_rights: "Image or portrait rights",
    },
    title: "Report content or media",
    lead: "No account is required. Identify the exact item and explain the concern in your own words; you do not need legal expertise.",
    name: "Your name",
    optional: "Optional",
    reportType: "Report type",
    sent: "Your notice was received. We will assess it and contact you if we need more information. Keep this reference:",
    submit: "Submit notice",
    topic: "Notice and action",
    url: "Exact URL",
  },
  pt: {
    back: "Informação jurídica",
    email: "O teu email",
    emailHint: "Usamos este email apenas para acompanhar esta denúncia.",
    explanation: "O que consideras ilegal ou lesivo de direitos?",
    goodFaith: "Partilhei de boa-fé a informação que conheço e considero correta.",
    ground: "Lei ou direito em causa",
    groundHint: "Opcional. Indica-o se souberes; não é necessária uma citação jurídica.",
    kinds: {
      copyright: "Direitos de autor",
      illegal_content: "Conteúdo ilegal",
      image_rights: "Direitos de imagem ou retrato",
    },
    title: "Denunciar conteúdo ou média",
    lead: "Não precisas de conta. Identifica o item exato e explica a preocupação pelas tuas palavras; não precisas de conhecimentos jurídicos.",
    name: "O teu nome",
    optional: "Opcional",
    reportType: "Tipo de denúncia",
    sent: "A denúncia foi recebida. Vamos avaliá-la e contactar-te se precisarmos de mais informação. Guarda esta referência:",
    submit: "Enviar denúncia",
    topic: "Denúncia e ação",
    url: "URL exato",
  },
} as const;

export function loader({ params }: Route.LoaderArgs) {
  return { locale: normalizeLocale(params.language) ?? "pt" };
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = createSupabaseServerClient(request);
  const result = await submitLegalNotice({
    formData: await request.formData(),
    locale,
    request,
    supabase,
  });

  return data(result, { headers, status: "errors" in result ? 400 : 201 });
}

export default function LegalReport({ actionData, loaderData }: Route.ComponentProps) {
  const content = copy[loaderData.locale];
  const errors = (actionData && "errors" in actionData ? actionData.errors : {}) ?? {};
  const values = actionData?.values;
  const receipt = actionData && "id" in actionData ? actionData.id : null;

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{content.topic}</p>
          <h1 className={styles.title}>{content.title}</h1>
          <p className={styles.lead}>{content.lead}</p>
        </header>
        {receipt ? (
          <div className={styles.success}>
            {content.sent} <strong>{receipt}</strong>
          </div>
        ) : (
          <Form method="post" className={styles.form}>
            <div className={styles.hiddenField} aria-hidden="true">
              <label>
                Website
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <div className={styles.fields}>
              <Field label={content.reportType} required error={errors.kind}>
                <Select name="kind" defaultValue={values?.kind ?? "illegal_content"}>
                  <option value="illegal_content">{content.kinds.illegal_content}</option>
                  <option value="copyright">{content.kinds.copyright}</option>
                  <option value="image_rights">{content.kinds.image_rights}</option>
                </Select>
              </Field>
              <Field label={content.url} required error={errors.contentUrl}>
                <TextInput
                  name="contentUrl"
                  type="url"
                  defaultValue={values?.contentUrl}
                  required
                />
              </Field>
              <Field label={content.explanation} required error={errors.explanation}>
                <TextArea
                  name="explanation"
                  minLength={20}
                  maxLength={8000}
                  defaultValue={values?.explanation}
                  required
                />
              </Field>
              <Field label={content.ground} hint={content.groundHint}>
                <TextArea
                  name="allegedLegalGround"
                  maxLength={2000}
                  defaultValue={values?.allegedLegalGround}
                />
              </Field>
              <Field label={content.name} hint={content.optional}>
                <TextInput
                  name="reporterName"
                  maxLength={200}
                  defaultValue={values?.reporterName}
                />
              </Field>
              <Field
                label={content.email}
                hint={content.emailHint}
                required
                error={errors.reporterEmail}
              >
                <TextInput
                  name="reporterEmail"
                  type="email"
                  maxLength={320}
                  defaultValue={values?.reporterEmail}
                  required
                />
              </Field>
              <label className={styles.checkbox}>
                <input name="goodFaithConfirmed" type="checkbox" value="1" required />
                <span>{content.goodFaith}</span>
              </label>
              {errors.goodFaith || errors.form ? (
                <p className={styles.error}>{errors.goodFaith ?? errors.form}</p>
              ) : null}
            </div>
            <div className={styles.actions}>
              <Button type="submit" variant="primary">
                {content.submit}
              </Button>
              <Link to={localizePath(loaderData.locale, "/legal")}>{content.back}</Link>
            </div>
          </Form>
        )}
      </main>
    </div>
  );
}
