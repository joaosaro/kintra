import type { CategoryKey, OrganizationType } from "~/lib/organizations/types";

export const communityIdeaStatuses = [
  "draft",
  "pending_review",
  "open",
  "paused",
  "launched",
  "closed",
  "rejected",
] as const;

export const communityIdeaParticipationTypes = [
  "attend",
  "organize",
  "volunteer",
  "offer_space",
  "offer_skills",
] as const;

export const communityIdeaOrganizerVisibilities = ["members", "public"] as const;

export const communityIdeaMemberVisibilities = ["members", "private"] as const;

export type CommunityIdeaStatus = (typeof communityIdeaStatuses)[number];

export type CommunityIdeaParticipationType = (typeof communityIdeaParticipationTypes)[number];

export type CommunityIdeaOrganizerVisibility = (typeof communityIdeaOrganizerVisibilities)[number];

export type CommunityIdeaMemberVisibility = (typeof communityIdeaMemberVisibilities)[number];

export type CommunityIdeaSummary = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  ideaType: OrganizationType;
  category: CategoryKey;
  city: string;
  neighborhood: string;
  status: CommunityIdeaStatus;
  participationNeeds: CommunityIdeaParticipationType[];
  memberCount: number;
  updateCount: number;
  createdAt: string;
  creatorDisplayName: string;
  updatedAt: string;
};

export type CommunityIdeaMember = {
  id: string;
  avatarUrl: string | null;
  displayName: string;
  participationType: CommunityIdeaParticipationType;
  introNote: string | null;
  visibility: CommunityIdeaMemberVisibility;
  createdAt: string;
};

export type CommunityIdeaUpdate = {
  id: string;
  body: string;
  /** Empty when the viewer may not see who the organizer is. */
  authorDisplayName: string;
  createdAt: string;
};

export type CommunityIdeaReply = {
  id: string;
  body: string;
  authorDisplayName: string;
  createdAt: string;
};

export type CommunityIdeaDetail = CommunityIdeaSummary & {
  description: string;
  createdBy: string;
  /** Empty when the organizer is visible to joined members only and the viewer has not joined. */
  creatorDisplayName: string;
  organizerVisibility: CommunityIdeaOrganizerVisibility;
  viewerMembership: CommunityIdeaMember | null;
  members: CommunityIdeaMember[];
  hiddenMemberCount: number;
  updates: CommunityIdeaUpdate[];
  replies: CommunityIdeaReply[];
  moderationDecision: CommunityIdeaModerationDecision | null;
};

export type CommunityIdeaModerationDecision = {
  automationUsed: boolean;
  createdAt: string;
  factualBasis: string;
  outcome: "approved" | "restricted";
  outcomeSummary: string;
  policyOrLegalGround: string;
  redressInformation: string | null;
  restrictionDuration: string | null;
  restrictionScope: string | null;
};

export type CommunityIdeaFormValues = {
  title: string;
  summary: string;
  description: string;
  ideaType: OrganizationType;
  category: CategoryKey;
  city: string;
  neighborhood: string;
  participationNeeds: CommunityIdeaParticipationType[];
  organizerVisibility: CommunityIdeaOrganizerVisibility;
};

export type CommunityIdeaJoinValues = {
  participationType: CommunityIdeaParticipationType;
  introNote: string;
  visibility: CommunityIdeaMemberVisibility;
};

export type CommunityIdeaFilters = {
  query: string;
  ideaType: OrganizationType | "all";
  category: CategoryKey | "all";
  status: CommunityIdeaStatus | "all";
};
