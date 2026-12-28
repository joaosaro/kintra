import { data, Form } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Button } from "~/components/ui/button";
import { Field, Select, TextArea, TextInput } from "~/components/ui/field";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import { dataRightsRequestStatuses } from "~/lib/legal/data-rights";
import { listDataRightsRequests, updateDataRightsRequest } from "~/lib/legal/data-rights.server";

import * as styles from "./legal.css";

import type { Route } from "./+types/review.data-rights";

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, "/review/data-rights"),
  );

  return data({ locale, requests: await listDataRightsRequests(supabase) }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireCurator(
    request,
    localizePath(locale, "/review/data-rights"),
  );
  const requests = await listDataRightsRequests(supabase);
  const formData = await request.formData();
  const item = requests.find((entry) => entry.id === String(formData.get("requestId") ?? ""));

  if (!item) {
    throw new Response("Not found", { status: 404, headers });
  }
  await updateDataRightsRequest({ formData, request: item, supabase, userId: user.id });

  return data({ ok: true }, { headers });
}

export default function ReviewDataRights({ loaderData }: Route.ComponentProps) {
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Privacy operations</p>
          <h1 className={styles.title}>Data-rights requests</h1>
          <p className={styles.lead}>
            Verify identity proportionately, track the one-month target, and leave an auditable case
            note.
          </p>
        </header>
        <div className={styles.stack}>
          {loaderData.requests.map((request) => (
            <article className={styles.card} key={request.id}>
              <h2>{request.type}</h2>
              <p className={styles.metadata}>
                {request.id} · {request.status} · due {new Date(request.dueAt).toLocaleDateString()}{" "}
                · updated {new Date(request.updatedAt).toLocaleDateString()}
              </p>
              <p data-replay="mask">
                <strong>{request.requesterName ?? "No name"}</strong> · {request.requesterEmail}
              </p>
              <p data-replay="mask">{request.description}</p>
              <Form method="post" className={styles.decisionGrid}>
                <input type="hidden" name="requestId" value={request.id} />
                <Field label="Status" required>
                  <Select name="status" defaultValue={request.status}>
                    {dataRightsRequestStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status.replaceAll("_", " ")}
                      </option>
                    ))}
                  </Select>
                </Field>
                <label className={styles.checkbox}>
                  <input
                    type="checkbox"
                    name="identityVerified"
                    value="1"
                    defaultChecked={Boolean(request.identityVerifiedAt)}
                  />
                  <span>Identity verified proportionately</span>
                </label>
                <Field
                  label="Identity method"
                  hint="Required before closing; do not copy identity documents here."
                >
                  <TextInput
                    name="identityMethod"
                    minLength={3}
                    maxLength={500}
                    defaultValue={request.identityMethod ?? ""}
                  />
                </Field>
                <Field
                  label="Decision reason"
                  hint="Required when the case is fulfilled, partly fulfilled, refused, or withdrawn."
                >
                  <TextArea
                    name="decisionReason"
                    minLength={10}
                    defaultValue={request.decisionReason ?? ""}
                  />
                </Field>
                <Field label="Case note" required>
                  <TextArea
                    name="responseSummary"
                    minLength={10}
                    defaultValue={request.responseSummary ?? ""}
                    required
                  />
                </Field>
                <Button type="submit" variant="primary">
                  Save case update
                </Button>
              </Form>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
