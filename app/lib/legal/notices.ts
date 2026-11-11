export const legalNoticeKinds = ["illegal_content", "copyright", "image_rights"] as const;

export const legalNoticeStatuses = [
  "received",
  "assessing",
  "actioned",
  "no_action",
  "escalated",
] as const;

export type LegalNoticeKind = (typeof legalNoticeKinds)[number];

export type LegalNoticeStatus = (typeof legalNoticeStatuses)[number];

export type LegalNotice = {
  id: string;
  kind: LegalNoticeKind;
  contentUrl: string;
  explanation: string;
  allegedLegalGround: string | null;
  reporterName: string | null;
  reporterEmail: string;
  status: LegalNoticeStatus;
  factualBasis: string | null;
  policyOrLegalGround: string | null;
  restrictionScope: string | null;
  restrictionDuration: string | null;
  automationUsed: boolean | null;
  redressInformation: string | null;
  outcomeSummary: string | null;
  outcomeNotifiedAt: string | null;
  createdAt: string;
};
