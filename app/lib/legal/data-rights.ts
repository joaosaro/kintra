export const dataRightsRequestTypes = [
  "access",
  "rectification",
  "erasure",
  "restriction",
  "objection",
  "portability",
] as const;

export type DataRightsRequestType = (typeof dataRightsRequestTypes)[number];

export const dataRightsRequestStatuses = [
  "received",
  "identity_pending",
  "verified",
  "in_progress",
  "fulfilled",
  "partially_fulfilled",
  "refused",
  "withdrawn",
] as const;

export type DataRightsRequestStatus = (typeof dataRightsRequestStatuses)[number];

export type DataRightsRequest = {
  id: string;
  type: DataRightsRequestType;
  status: DataRightsRequestStatus;
  requesterName: string | null;
  requesterEmail: string;
  description: string;
  dueAt: string;
  createdAt: string;
  identityVerifiedAt: string | null;
  identityMethod: string | null;
  decisionReason: string | null;
  responseSummary: string | null;
  decidedAt: string | null;
  ownerId: string | null;
  updatedAt: string;
};
