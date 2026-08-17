export type OrganizationClaimStatus =
  | "pending"
  | "needs_information"
  | "approved"
  | "rejected"
  | "withdrawn";

export type ManagedOrganization = {
  id: string;
  name: string;
  slug: string;
  updatedAt: string;
};

export type OrganizationClaim = {
  claimantUserId?: string;
  id: string;
  organizationId: string;
  organizationName: string;
  organizationSlug: string;
  organizationEmail: string;
  relationship: string;
  roleTitle: string | null;
  status: OrganizationClaimStatus;
  verificationNote: string;
  reviewNote: string | null;
  claimantName?: string;
  claimantEmail?: string;
  createdAt: string;
};
