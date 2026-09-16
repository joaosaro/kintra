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

export async function action({ request }: Route.ActionArgs) {
  const { headers, supabase } = createSupabaseServerClient(request);
  const result = await submitDataRightsRequest({ formData: await request.formData(), supabase });

  return data(result, { headers, status: "errors" in result ? 400 : 201 });
}

export default function DataRightsRequest({ actionData, loaderData }: Route.ComponentProps) {
  const errors = actionData && "errors" in actionData ? actionData.errors : {};
  const receipt = actionData && "id" in actionData ? actionData.id : null;
  const values = actionData?.values;

  return <div className={styles.page}><SiteHeader /><main className={styles.main}>
    <header className={styles.intro}><p className={styles.eyebrow}>Data rights</p><h1 className={styles.title}>Make a data-rights request</h1><p className={styles.lead}>Use this public intake for access, correction, deletion, restriction, objection, or portability. We will verify identity proportionately before disclosing or changing account data.</p></header>
    {receipt ? <div className={styles.success}>Request received. Keep this reference: <strong>{receipt}</strong></div> : <Form method="post" className={styles.form}>
      <div className={styles.hiddenField} aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className={styles.fields}>
        <Field label="Right requested" required error={errors?.requestType}><Select name="requestType" defaultValue={values?.requestType ?? "access"}><option value="access">Access</option><option value="rectification">Correction</option><option value="erasure">Deletion</option><option value="restriction">Restriction</option><option value="objection">Objection</option><option value="portability">Portability</option></Select></Field>
        <Field label="Name" hint="Optional"><TextInput name="requesterName" maxLength={200} defaultValue={values?.requesterName} /></Field>
        <Field label="Account email" required error={errors?.requesterEmail}><TextInput name="requesterEmail" type="email" maxLength={320} defaultValue={values?.requesterEmail} required /></Field>
        <Field label="What should we locate or change?" required error={errors?.description}><TextArea name="description" minLength={10} maxLength={8000} defaultValue={values?.description} required /></Field>
        {errors?.form ? <p className={styles.error}>{errors.form}</p> : null}
      </div>
      <div className={styles.actions}><Button type="submit" variant="primary">Submit request</Button><Link to={localizePath(loaderData.locale, "/legal/data-rights")}>Data-rights information</Link></div>
    </Form>}
  </main></div>;
}
