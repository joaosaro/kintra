import { notifyDataRightsRequest } from "~/lib/notifications/admin-notifications.server";
import { consumeAnonymousFormRateLimit } from "~/lib/security/anonymous-form-rate-limit.server";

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
    rateLimit: "Too many requests were sent recently. Wait an hour and try again.",
    type: "Choose a right.",
  },
  pt: {
    description: "Descreve o pedido com pelo menos 10 caracteres.",
    email: "Indica um endereço de email válido.",
    form: "Não foi possível enviar o pedido.",
    rateLimit:
      "Foram enviados demasiados pedidos recentemente. Aguarda uma hora e tenta novamente.",
    type: "Escolhe o direito que queres exercer.",
  },
} as const;

export async function submitDataRightsRequest({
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

  const rateLimitAllowed = await consumeAnonymousFormRateLimit({
    formKey: "data_rights",
    request,
    supabase,
  });

  if (!rateLimitAllowed) {
    return { errors: { form: messages.rateLimit }, values };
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

  await notifyDataRightsRequest({
    description,
    id,
    requesterEmail,
    requesterName: requesterName || null,
    requestType: type,
  });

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
    identityMethod: row.identity_method ? String(row.identity_method) : null,
    decisionReason: row.decision_reason ? String(row.decision_reason) : null,
    responseSummary: row.response_summary ? String(row.response_summary) : null,
    decidedAt: row.decided_at ? String(row.decided_at) : null,
    ownerId: row.owner_id ? String(row.owner_id) : null,
    updatedAt: String(row.updated_at),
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
  const identityMethod = text(formData, "identityMethod");
  const identityVerified =
    formData.get("identityVerified") === "1" || Boolean(request.identityVerifiedAt);
  const terminalStatuses = ["fulfilled", "partially_fulfilled", "refused", "withdrawn"];

  if (!dataRightsRequestStatuses.includes(status as never) || summary.length < 10) {
    throw new Error("A valid status and case note are required.");
  }

  if (identityVerified && identityMethod.length < 3) {
    throw new Error("Record the proportionate identity-verification method.");
  }

  if (terminalStatuses.includes(status) && (reason.length < 10 || !identityVerified)) {
    throw new Error("A verified identity and reason are required before closing a case.");
  }

  const now = new Date().toISOString();
  const { error } = await supabase
    .from("data_rights_requests")
    .update({
      status,
      decision_reason: reason,
      response_summary: summary,
      decided_at: terminalStatuses.includes(status) ? now : null,
      identity_method: identityVerified ? identityMethod : null,
      identity_verified_at: identityVerified ? (request.identityVerifiedAt ?? now) : null,
      owner_id: userId,
      updated_at: now,
    })
    .eq("id", request.id);

  if (error) {
    throw error;
  }
}
