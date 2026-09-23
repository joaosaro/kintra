import { data, Form, Link } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Button } from "~/components/ui/button";
import { Field, Select, TextArea, TextInput } from "~/components/ui/field";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import { submitDataRightsRequest } from "~/lib/legal/data-rights.server";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import * as styles from "./legal.css";

import type { Route } from "./+types/legal.data-rights.request";

export function loader({ params }: Route.LoaderArgs) {
  return { locale: normalizeLocale(params.language) ?? "pt" };
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = createSupabaseServerClient(request);
  const result = await submitDataRightsRequest({
    formData: await request.formData(),
    locale,
    request,
    supabase,
  });

  return data(result, { headers, status: "errors" in result ? 400 : 201 });
}

export default function DataRightsRequest({ actionData, loaderData }: Route.ComponentProps) {
  const copy = {
    en: {
      back: "Data-rights information",
      description: "What should we locate or change?",
      eyebrow: "Data rights",
      lead: "Use this form to ask for access, correction, deletion, restriction, objection, or portability. We will only ask for the information needed to find your records and verify the request.",
      name: "Name",
      nameHint: "Optional",
      noId: "Please do not attach or send identity documents now. If verification is needed, we will explain a proportionate next step.",
      receipt:
        "Request received. We will review it and contact you if we need more information. Keep this reference:",
      requesterEmail: "Email where we can contact you",
      requesterEmailHint: "We use this only to follow up on your request.",
      requestType: "Right requested",
      submit: "Submit request",
      title: "Make a data-rights request",
      types: {
        access: "Access",
        erasure: "Deletion",
        objection: "Objection",
        portability: "Portability",
        rectification: "Correction",
        restriction: "Restriction",
      },
    },
    pt: {
      back: "Informação sobre direitos de dados",
      description: "Que dados devemos localizar ou alterar?",
      eyebrow: "Direitos sobre os dados",
      lead: "Usa este formulário para pedir acesso, correção, eliminação, limitação, oposição ou portabilidade. Pediremos apenas a informação necessária para localizar os registos e verificar o pedido.",
      name: "Nome",
      nameHint: "Opcional",
      noId: "Não anexes nem envies documentos de identificação nesta fase. Se for preciso verificar a identidade, explicaremos um passo proporcional.",
      receipt:
        "Pedido recebido. Vamos analisá-lo e contactar-te se precisarmos de mais informação. Guarda esta referência:",
      requesterEmail: "Email onde podemos contactar-te",
      requesterEmailHint: "Usamos este email apenas para acompanhar o teu pedido.",
      requestType: "Direito a exercer",
      submit: "Enviar pedido",
      title: "Fazer um pedido sobre os teus dados",
      types: {
        access: "Acesso",
        erasure: "Eliminação",
        objection: "Oposição",
        portability: "Portabilidade",
        rectification: "Correção",
        restriction: "Limitação",
      },
    },
  } as const;
  const content = copy[loaderData.locale];
  const errors = actionData && "errors" in actionData ? actionData.errors : {};
  const receipt = actionData && "id" in actionData ? actionData.id : null;
  const values = actionData?.values;

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{content.eyebrow}</p>
          <h1 className={styles.title}>{content.title}</h1>
          <p className={styles.lead}>{content.lead}</p>
          <p>{content.noId}</p>
        </header>
        {receipt ? (
          <div className={styles.success}>
            {content.receipt} <strong>{receipt}</strong>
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
              <Field label={content.requestType} required error={errors?.requestType}>
                <Select name="requestType" defaultValue={values?.requestType ?? "access"}>
                  <option value="access">{content.types.access}</option>
                  <option value="rectification">{content.types.rectification}</option>
                  <option value="erasure">{content.types.erasure}</option>
                  <option value="restriction">{content.types.restriction}</option>
                  <option value="objection">{content.types.objection}</option>
                  <option value="portability">{content.types.portability}</option>
                </Select>
              </Field>
              <Field label={content.name} hint={content.nameHint}>
                <TextInput
                  name="requesterName"
                  maxLength={200}
                  defaultValue={values?.requesterName}
                />
              </Field>
              <Field
                label={content.requesterEmail}
                hint={content.requesterEmailHint}
                required
                error={errors?.requesterEmail}
              >
                <TextInput
                  name="requesterEmail"
                  type="email"
                  maxLength={320}
                  defaultValue={values?.requesterEmail}
                  required
                />
              </Field>
              <Field label={content.description} required error={errors?.description}>
                <TextArea
                  name="description"
                  minLength={10}
                  maxLength={8000}
                  defaultValue={values?.description}
                  required
                />
              </Field>
              {errors?.form ? <p className={styles.error}>{errors.form}</p> : null}
            </div>
            <div className={styles.actions}>
              <Button type="submit" variant="primary">
                {content.submit}
              </Button>
              <Link to={localizePath(loaderData.locale, "/legal/data-rights")}>{content.back}</Link>
            </div>
          </Form>
        )}
      </main>
    </div>
  );
}
