import {
  dataRightsRequestTypes,
  dataRightsRequestStatuses,
  type DataRightsRequest,
} from "./data-rights";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { SupportedLocale } from "~/lib/i18n";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();

const submissionErrors = {
  en: {
    description: "Describe the request in at least 10 characters.",
    email: "Enter a valid email address.",
    form: "The request could not be submitted.",
    type: "Choose a right.",
  },
  pt: {
    description: "Descreve o pedido com pelo menos 10 caracteres.",
    email: "Indica um endereço de email válido.",
    form: "Não foi possível enviar o pedido.",
    type: "Escolhe o direito que queres exercer.",
  },
} as const;

export async function submitDataRightsRequest({
  formData,
  locale,
  supabase,
}: {
  formData: FormData;
  locale: SupportedLocale;
  supabase: SupabaseClient;
}) {
  const type = text(formData, "requestType");
  const requesterEmail = text(formData, "requesterEmail");
  const description = text(formData, "description");
  const requesterName = text(formData, "requesterName");
  const errors: Record<string, string> = {};
  const messages = submissionErrors[locale];

  if (!dataRightsRequestTypes.includes(type as never)) {
    errors.requestType = messages.type;
  }

  if (!emailPattern.test(requesterEmail)) {
    errors.requesterEmail = messages.email;
  }

  if (description.length < 10) {
    errors.description = messages.description;
  }

  if (text(formData, "website")) {
    errors.form = messages.form;
  }
  const values = { description, requesterEmail, requesterName, requestType: type };

  if (Object.keys(errors).length) {
    return { errors, values };
  }
  const id = crypto.randomUUID();
  const { error } = await supabase.from("data_rights_requests").insert({
    id,
    request_type: type,
    requester_name: requesterName || null,
    requester_email: requesterEmail,
    description,
  });

  if (error) {
    throw new Error("Unable to submit the data-rights request.");
  }

  return { id, values };
}

function mapRequest(row: Record<string, unknown>): DataRightsRequest {
  return {
    id: String(row.id),
    type: row.request_type as DataRightsRequest["type"],
    status: row.status as DataRightsRequest["status"],
    requesterName: row.requester_name ? String(row.requester_name) : null,
    requesterEmail: String(row.requester_email),
    description: String(row.description),
    dueAt: String(row.due_at),
    createdAt: String(row.created_at),
    identityVerifiedAt: row.identity_verified_at ? String(row.identity_verified_at) : null,
    decisionReason: row.decision_reason ? String(row.decision_reason) : null,
    responseSummary: row.response_summary ? String(row.response_summary) : null,
  };
}

export async function listDataRightsRequests(supabase: SupabaseClient) {
  const { data, error } = await supabase.from("data_rights_requests").select("*").order("due_at");

  if (error) {
    throw new Error("Unable to load data-rights requests.");
  }

  return (data ?? []).map((row) => mapRequest(row as Record<string, unknown>));
}

export async function updateDataRightsRequest({
  formData,
  request,
  supabase,
  userId,
}: {
  formData: FormData;
  request: DataRightsRequest;
  supabase: SupabaseClient;
  userId: string;
}) {
  const status = text(formData, "status");
  const reason = text(formData, "decisionReason");
  const summary = text(formData, "responseSummary");

  if (
    !dataRightsRequestStatuses.includes(status as never) ||
    reason.length < 10 ||
    summary.length < 10
  ) {
    throw new Error("A status, reason, and response summary are required.");
  }
  const now = new Date().toISOString();
  const { error } = await supabase
    .from("data_rights_requests")
    .update({
      status,
      decision_reason: reason,
      response_summary: summary,
      decided_at: ["fulfilled", "partially_fulfilled", "refused", "withdrawn"].includes(status)
        ? now
        : null,
      identity_verified_at:
        formData.get("identityVerified") === "1" ? now : request.identityVerifiedAt,
      owner_id: userId,
      updated_at: now,
    })
    .eq("id", request.id);

  if (error) {
    throw error;
  }
  await supabase
    .from("data_rights_request_events")
    .insert({
      request_id: request.id,
      actor_id: userId,
      event_type: "status_change",
      from_status: request.status,
      to_status: status,
      note: summary,
    });
}
