import type { AuthUser } from "~/lib/auth/user";

export type HeaderNavState = {
  accountOrganizationsCurrent: boolean;
  adminTeamCurrent: boolean;
  adminUsersCurrent: boolean;
  contributeCurrent: boolean;
  discoveryCurrent: boolean;
  ideasCurrent: boolean;
  mapCurrent: boolean;
  ownershipReviewCurrent: boolean;
  profileCurrent: boolean;
  profileIdeasCurrent: boolean;
  profileSettingsCurrent: boolean;
  reviewCurrent: boolean;
  savedCurrent: boolean;
  submissionsCurrent: boolean;
};

export type HeaderPendingCounts = {
  accountPendingCount: number;
  incompleteOwnedProfileCount: number | null;
  pendingOwnershipClaimCount: number | null;
  pendingReviewCount: number | null;
  pendingTeamJoinRequestCount: number | null;
};

export type HeaderPaths = {
  ideasPath: string;
  loginPath: string;
  submissionPath: string;
};

export type HeaderUser = AuthUser | null;
