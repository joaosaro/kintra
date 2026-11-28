import type { ProfileCompletion } from "~/lib/organizations/profile-completion";

export type OrganizationClaimStatus =
  | "pending"
  | "needs_information"
  | "approved"
  | "rejected"
  | "withdrawn";

export type ManagedOrganization = {
  completion: ProfileCompletion;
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

export type OrganizationRemovalRequestStatus = "pending" | "approved" | "rejected";

export type OrganizationRemovalRequest = {
  createdAt: string;
  id: string;
  organizationId: string;
  organizationName: string;
  organizationSlug: string;
  reason: string;
  reviewNote: string | null;
  status: OrganizationRemovalRequestStatus;
};

export type MyOrganizationsActionError =
  | "relinquish_failed"
  | "removal_duplicate"
  | "removal_failed"
  | "removal_reason";

export type OwnershipReviewActionError =
  | "removal_confirmation"
  | "removal_failed"
  | "replace_selection";

export type RepresentativeSource = "assignment" | "claim" | "invitation" | "legacy";

export type ClaimRepresentative = {
  displayName: string;
  /** Account email, for curators only. Null when it could not be loaded. */
  email: string | null;
  source: RepresentativeSource;
  userId: string;
};
