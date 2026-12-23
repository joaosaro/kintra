import { data, Form } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Button } from "~/components/ui/button";
import { Field, Select, TextArea, TextInput } from "~/components/ui/field";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import { legalNoticeStatuses } from "~/lib/legal/notices";
import { decideLegalNotice, listLegalNotices } from "~/lib/legal/notices.server";

import * as styles from "./legal.css";

import type { Route } from "./+types/review.notices";

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, "/review/notices"),
  );
  const notices = await listLegalNotices(supabase);

  return data({ locale, notices }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireCurator(
    request,
    localizePath(locale, "/review/notices"),
  );
  const formData = await request.formData();
  const notices = await listLegalNotices(supabase);
  const notice = notices.find((item) => item.id === String(formData.get("noticeId") ?? ""));

  if (!notice) {
    throw new Response("Not found", { headers, status: 404 });
  }

  return decideLegalNotice({ formData, headers, locale, moderator: user, notice, supabase });
}

export default function ReviewLegalNotices({ loaderData }: Route.ComponentProps) {
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Moderation</p>
          <h1 className={styles.title}>Legal notices</h1>
          <p className={styles.lead}>
            Assess precise reports and record the factual basis, ground, scope, duration,
            automation, outcome, and redress for every decision.
          </p>
        </header>
        <div className={styles.stack}>
          {loaderData.notices.length === 0 ? (
            <div className={styles.card}>
              <h2>No notices waiting</h2>
            </div>
          ) : (
            loaderData.notices.map((notice) => (
              <article className={styles.card} key={notice.id}>
                <h2>{notice.kind.replaceAll("_", " ")}</h2>
                <p className={styles.metadata}>
                  {notice.id} · {notice.status} · {new Date(notice.createdAt).toLocaleString()}
                </p>
                <p data-replay="mask">
                  <a href={notice.contentUrl} rel="noreferrer" target="_blank">
                    {notice.contentUrl}
                  </a>
                </p>
                <p data-replay="mask">{notice.explanation}</p>
                {notice.allegedLegalGround ? (
                  <p>
                    <strong>Alleged ground:</strong>{" "}
                    <span data-replay="mask">{notice.allegedLegalGround}</span>
                  </p>
                ) : null}
                <p>
                  <strong>Reporter:</strong>{" "}
                  <span data-replay="mask">
                    {notice.reporterName ?? "Not supplied"} · {notice.reporterEmail}
                  </span>
                </p>
                <Form method="post" className={styles.decisionGrid}>
                  <input type="hidden" name="noticeId" value={notice.id} />
                  <Field label="Decision status" required>
                    <Select name="status" defaultValue={notice.status}>
                      {legalNoticeStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status.replaceAll("_", " ")}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Factual basis" required>
                    <TextArea
                      name="factualBasis"
                      minLength={10}
                      defaultValue={notice.factualBasis ?? ""}
                      required
                    />
                  </Field>
                  <Field label="Policy or legal ground" required>
                    <TextInput
                      name="policyOrLegalGround"
                      defaultValue={notice.policyOrLegalGround ?? ""}
                      required
                    />
                  </Field>
                  <Field
                    label="Restriction scope"
                    hint="Content, account, territory, or other scope."
                  >
                    <TextInput
                      name="restrictionScope"
                      defaultValue={notice.restrictionScope ?? ""}
                    />
                  </Field>
                  <Field
                    label="Restriction duration"
                    hint="Permanent, temporary period, or not applicable."
                  >
                    <TextInput
                      name="restrictionDuration"
                      defaultValue={notice.restrictionDuration ?? ""}
                    />
                  </Field>
                  <label className={styles.checkbox}>
                    <input
                      type="checkbox"
                      name="automationUsed"
                      value="1"
                      defaultChecked={notice.automationUsed === true}
                    />
                    <span>Automated means materially contributed to this decision.</span>
                  </label>
                  <Field label="Outcome summary" required>
                    <TextArea
                      name="outcomeSummary"
                      minLength={10}
                      defaultValue={notice.outcomeSummary ?? ""}
                      required
                    />
                  </Field>
                  <Field label="Redress information">
                    <TextArea
                      name="redressInformation"
                      defaultValue={notice.redressInformation ?? ""}
                    />
                  </Field>
                  <Button type="submit" variant="primary">
                    Record reasoned decision
                  </Button>
                </Form>
              </article>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
