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
    title: "Report content or media",
    lead: "No account is required. Give enough detail for a precise assessment.",
    sent: "Your notice was received. Keep this reference:",
    submit: "Submit notice",
  },
  pt: {
    title: "Denunciar conteúdo ou média",
    lead: "Não precisas de conta. Inclui detalhe suficiente para uma avaliação precisa.",
    sent: "A denúncia foi recebida. Guarda esta referência:",
    submit: "Enviar denúncia",
  },
} as const;

export function loader({ params }: Route.LoaderArgs) {
  return { locale: normalizeLocale(params.language) ?? "pt" };
}

export async function action({ request }: Route.ActionArgs) {
  const { headers, supabase } = createSupabaseServerClient(request);
  const result = await submitLegalNotice({ formData: await request.formData(), supabase });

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
          <p className={styles.eyebrow}>Notice and action</p>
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
              <Field label="Report type" required error={errors.kind}>
                <Select name="kind" defaultValue={values?.kind ?? "illegal_content"}>
                  <option value="illegal_content">Illegal content</option>
                  <option value="copyright">Copyright</option>
                  <option value="image_rights">Image or portrait rights</option>
                </Select>
              </Field>
              <Field label="Exact URL" required error={errors.contentUrl}>
                <TextInput
                  name="contentUrl"
                  type="url"
                  defaultValue={values?.contentUrl}
                  required
                />
              </Field>
              <Field
                label="What is allegedly illegal or rights-infringing?"
                required
                error={errors.explanation}
              >
                <TextArea
                  name="explanation"
                  minLength={20}
                  maxLength={8000}
                  defaultValue={values?.explanation}
                  required
                />
              </Field>
              <Field
                label="Legal ground (if known)"
                hint="Optional. Name the law or right if you know it."
              >
                <TextArea
                  name="allegedLegalGround"
                  maxLength={2000}
                  defaultValue={values?.allegedLegalGround}
                />
              </Field>
              <Field label="Your name" hint="Optional">
                <TextInput
                  name="reporterName"
                  maxLength={200}
                  defaultValue={values?.reporterName}
                />
              </Field>
              <Field label="Your email" required error={errors.reporterEmail}>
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
                <span>
                  I confirm that this notice is complete, accurate to the best of my knowledge, and
                  submitted in good faith.
                </span>
              </label>
              {errors.goodFaith || errors.form ? (
                <p className={styles.error}>{errors.goodFaith ?? errors.form}</p>
              ) : null}
            </div>
            <div className={styles.actions}>
              <Button type="submit" variant="primary">
                {content.submit}
              </Button>
              <Link to={localizePath(loaderData.locale, "/legal")}>Legal information</Link>
            </div>
          </Form>
        )}
      </main>
    </div>
  );
}
