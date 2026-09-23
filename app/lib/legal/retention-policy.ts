export type RetentionAction = "delete" | "anonymize" | "review" | "suppress";

export type RetentionRule = {
  category: string;
  purpose: string;
  period: string;
  trigger: string;
  owner: string;
  action: RetentionAction;
  automated: boolean;
  method: string;
};

export const retentionRules: readonly RetentionRule[] = [
  {
    category: "rejected submissions and files",
    purpose: "fraud, provenance, and correction handling",
    period: "12 months",
    trigger: "rejection",
    owner: "editorial",
    action: "delete",
    automated: false,
    method:
      "Delete the database record and associated Storage objects after a storage-aware job is approved.",
  },
  {
    category: "rejected or withdrawn ownership claims",
    purpose: "fraud and authority dispute handling",
    period: "12 months",
    trigger: "review or withdrawal",
    owner: "moderation",
    action: "delete",
    automated: true,
    method: "Daily database deletion by reviewed_at or updated_at.",
  },
  {
    category: "unsuccessful team requests",
    purpose: "respond to volunteering enquiries",
    period: "6 months",
    trigger: "request closed",
    owner: "operations",
    action: "delete",
    automated: true,
    method: "Daily database deletion of closed requests.",
  },
  {
    category: "legal notices and rights cases",
    purpose: "legal accountability and claims defence",
    period: "3 years",
    trigger: "decision",
    owner: "privacy",
    action: "delete",
    automated: true,
    method: "Daily database deletion unless legal_hold is set.",
  },
  {
    category: "moderation decisions and reports",
    purpose: "fair moderation, redress, and safety",
    period: "3 years",
    trigger: "case closure",
    owner: "moderation",
    action: "review",
    automated: false,
    method: "Annual review pending consistent closure timestamps and legal-hold fields.",
  },
  {
    category: "transactional email delivery logs",
    purpose: "delivery troubleshooting",
    period: "30 days",
    trigger: "send time",
    owner: "operations",
    action: "delete",
    automated: false,
    method: "Enforce in the provider configuration and verify quarterly.",
  },
  {
    category: "routine application and infrastructure logs",
    purpose: "security and troubleshooting",
    period: "90 days",
    trigger: "event time",
    owner: "engineering",
    action: "delete",
    automated: false,
    method: "Enforce in each hosting provider and verify quarterly.",
  },
  {
    category: "outreach leads without a response",
    purpose: "one-to-one community outreach",
    period: "6 months",
    trigger: "last contact",
    owner: "outreach",
    action: "delete",
    automated: false,
    method: "Delete from the outreach register during the monthly review.",
  },
  {
    category: "backups",
    purpose: "service recovery",
    period: "provider schedule, no longer than necessary",
    trigger: "backup creation",
    owner: "engineering",
    action: "delete",
    automated: false,
    method: "Configure provider expiry and document restoration/deletion behavior.",
  },
  {
    category: "deleted-account private content",
    purpose: "short recovery and dispute window",
    period: "30 days",
    trigger: "account deletion",
    owner: "privacy",
    action: "delete",
    automated: true,
    method:
      "The self-service member workflow revokes sessions, removes private linked data and Storage objects, and anonymizes retained directory facts. Privileged accounts require review.",
  },
  {
    category: "suppression records",
    purpose: "honour objection or outreach opt-out",
    period: "while needed",
    trigger: "objection",
    owner: "privacy",
    action: "suppress",
    automated: false,
    method: "Keep only the normalized destination and reason needed to prevent re-contact.",
  },
  {
    category: "anonymous-form rate-limit counters",
    purpose: "prevent form abuse",
    period: "2 hours",
    trigger: "start of hourly window",
    owner: "security",
    action: "delete",
    automated: true,
    method:
      "Daily deletion; counters contain only a server-keyed HMAC, never a raw network address.",
  },
];

export function retentionDeadline(triggeredAt: Date, periodDays: number) {
  const deadline = new Date(triggeredAt);
  deadline.setUTCDate(deadline.getUTCDate() + periodDays);

  return deadline;
}
