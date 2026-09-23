import { redirect } from "react-router";

import { localizePath, type SupportedLocale } from "~/lib/i18n";
import { consumeAnonymousFormRateLimit } from "~/lib/security/anonymous-form-rate-limit.server";

import { notifyLegalNoticeOutcome } from "./notice-notifications.server";
import {
  legalNoticeKinds,
  legalNoticeStatuses,
  type LegalNotice,
  type LegalNoticeKind,
  type LegalNoticeStatus,
} from "./notices";

import type { SupabaseClient, User } from "@supabase/supabase-js";

type DatabaseRow = Record<string, unknown>;

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);

    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function text(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

const submissionErrors = {
  en: {
    email: "Enter a valid email address.",
    explanation: "Explain the issue in at least 20 characters.",
    form: "The report could not be submitted.",
    goodFaith: "Confirm that the report is complete and made in good faith.",
    kind: "Choose a report type.",
    rateLimit: "Too many reports were sent recently. Wait an hour and try again.",
    url: "Enter the exact http:// or https:// URL.",
  },
  pt: {
    email: "Indica um endereço de email válido.",
    explanation: "Explica o problema com pelo menos 20 caracteres.",
    form: "Não foi possível enviar a denúncia.",
    goodFaith: "Confirma que a denúncia está completa e é feita de boa-fé.",
    kind: "Escolhe o tipo de denúncia.",
    rateLimit:
      "Foram enviadas demasiadas denúncias recentemente. Aguarda uma hora e tenta novamente.",
    url: "Indica o URL exato, começando por http:// ou https://.",
  },
} as const;

export async function submitLegalNotice({
  formData,
  locale,
  request,
  supabase,
}: {
  formData: FormData;
  locale: SupportedLocale;
  request: Request;
  supabase: SupabaseClient;
}) {
  const kind = text(formData, "kind");
  const contentUrl = text(formData, "contentUrl");
  const explanation = text(formData, "explanation");
  const allegedLegalGround = text(formData, "allegedLegalGround");
  const reporterName = text(formData, "reporterName");
  const reporterEmail = text(formData, "reporterEmail");
  const errors: Record<string, string> = {};
  const messages = submissionErrors[locale];

  if (!legalNoticeKinds.includes(kind as LegalNoticeKind)) {
    errors.kind = messages.kind;
  }

  if (!isHttpUrl(contentUrl)) {
    errors.contentUrl = messages.url;
  }

  if (explanation.length < 20) {
    errors.explanation = messages.explanation;
  }

  if (!isEmail(reporterEmail)) {
    errors.reporterEmail = messages.email;
  }

  if (formData.get("goodFaithConfirmed") !== "1") {
    errors.goodFaith = messages.goodFaith;
  }

  if (text(formData, "website")) {
    errors.form = messages.form;
  }

  const values = {
    allegedLegalGround,
    contentUrl,
    explanation,
    kind,
    reporterEmail,
    reporterName,
  };

  if (Object.keys(errors).length > 0) {
    return { errors, values };
  }

  const rateLimitAllowed = await consumeAnonymousFormRateLimit({
    formKey: "legal_notice",
    request,
    supabase,
  });

  if (!rateLimitAllowed) {
    return { errors: { form: messages.rateLimit }, values };
  }

  const id = crypto.randomUUID();
  const { error } = await supabase.from("legal_notices").insert({
    alleged_legal_ground: allegedLegalGround || null,
    content_url: contentUrl,
    explanation,
    good_faith_confirmed: true,
    id,
    kind,
    reporter_email: reporterEmail,
    reporter_name: reporterName || null,
  });

  if (error) {
    throw new Error("Unable to submit the legal notice.");
  }

  return { id, values };
}

function mapNotice(row: DatabaseRow): LegalNotice {
  return {
    allegedLegalGround: row.alleged_legal_ground ? String(row.alleged_legal_ground) : null,
    automationUsed: typeof row.automation_used === "boolean" ? row.automation_used : null,
    contentUrl: String(row.content_url),
    createdAt: String(row.created_at),
    explanation: String(row.explanation),
    factualBasis: row.factual_basis ? String(row.factual_basis) : null,
    id: String(row.id),
    kind: row.kind as LegalNoticeKind,
    outcomeNotifiedAt: row.outcome_notified_at ? String(row.outcome_notified_at) : null,
    outcomeSummary: row.outcome_summary ? String(row.outcome_summary) : null,
    policyOrLegalGround: row.policy_or_legal_ground ? String(row.policy_or_legal_ground) : null,
    redressInformation: row.redress_information ? String(row.redress_information) : null,
    reporterEmail: String(row.reporter_email),
    reporterName: row.reporter_name ? String(row.reporter_name) : null,
    restrictionDuration: row.restriction_duration ? String(row.restriction_duration) : null,
    restrictionScope: row.restriction_scope ? String(row.restriction_scope) : null,
    status: row.status as LegalNoticeStatus,
  };
}

export async function listLegalNotices(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("legal_notices")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Unable to load legal notices.");
  }

  return (data ?? []).map((row) => mapNotice(row as DatabaseRow));
}

export async function decideLegalNotice({
  formData,
  headers,
  locale,
  moderator,
  notice,
  supabase,
}: {
  formData: FormData;
  headers: Headers;
  locale: SupportedLocale;
  moderator: User;
  notice: LegalNotice;
  supabase: SupabaseClient;
}) {
  const status = text(formData, "status") as LegalNoticeStatus;
  const factualBasis = text(formData, "factualBasis");
  const policyOrLegalGround = text(formData, "policyOrLegalGround");
  const outcomeSummary = text(formData, "outcomeSummary");

  if (
    !legalNoticeStatuses.includes(status) ||
    factualBasis.length < 10 ||
    policyOrLegalGround.length < 3 ||
    outcomeSummary.length < 10
  ) {
    throw new Response("A reasoned decision is required.", { headers, status: 400 });
  }

  const decidedAt = new Date().toISOString();
  const { error } = await supabase
    .from("legal_notices")
    .update({
      automation_used: formData.get("automationUsed") === "1",
      decided_at: decidedAt,
      decided_by: moderator.id,
      factual_basis: factualBasis,
      outcome_summary: outcomeSummary,
      policy_or_legal_ground: policyOrLegalGround,
      redress_information: text(formData, "redressInformation") || null,
      restriction_duration: text(formData, "restrictionDuration") || null,
      restriction_scope: text(formData, "restrictionScope") || null,
      status,
      updated_at: decidedAt,
    })
    .eq("id", notice.id);

  if (error) {
    throw new Error("Unable to record the moderation decision.");
  }

  const { error: eventError } = await supabase.from("legal_notice_events").insert({
    actor_id: moderator.id,
    event_type: "decision_recorded",
    from_status: notice.status,
    note: outcomeSummary,
    notice_id: notice.id,
    to_status: status,
  });

  if (eventError) {
    throw new Error("Unable to record the notice audit event.");
  }

  const notified = await notifyLegalNoticeOutcome({
    outcome: outcomeSummary,
    redress: text(formData, "redressInformation") || null,
    reference: notice.id,
    to: notice.reporterEmail,
  });

  if (notified) {
    await supabase
      .from("legal_notices")
      .update({ outcome_notified_at: new Date().toISOString() })
      .eq("id", notice.id);
  }

  throw redirect(localizePath(locale, "/review/notices"), { headers });
}
