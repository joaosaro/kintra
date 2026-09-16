export type RetentionAction = "delete" | "anonymize" | "review" | "suppress";

export type RetentionRule = {
  category: string;
  purpose: string;
  period: string;
  trigger: string;
  owner: string;
  action: RetentionAction;
};

export const retentionRules: readonly RetentionRule[] = [
  { category: "rejected submissions", purpose: "fraud and correction handling", period: "12 months", trigger: "rejection", owner: "editorial", action: "delete" },
  { category: "legal notices and rights cases", purpose: "legal accountability", period: "3 years after closure", trigger: "closure", owner: "privacy", action: "review" },
  { category: "routine logs", purpose: "security and troubleshooting", period: "90 days", trigger: "event time", owner: "engineering", action: "delete" },
  { category: "deleted-account content", purpose: "grace period and dispute handling", period: "30 days", trigger: "account deletion", owner: "privacy", action: "delete" },
  { category: "suppression records", purpose: "honour objection or opt-out", period: "while needed", trigger: "objection", owner: "privacy", action: "suppress" },
];

export function retentionDeadline(triggeredAt: Date, periodDays: number) {
  const deadline = new Date(triggeredAt);
  deadline.setUTCDate(deadline.getUTCDate() + periodDays);

  return deadline;
}
