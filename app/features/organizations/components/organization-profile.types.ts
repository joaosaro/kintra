import type { useProfileSectionNav } from "~/features/organizations/hooks/use-profile-section-nav";
import type {
  MemberAffiliation,
  PublicMemberAffiliationStats,
} from "~/lib/member-affiliations/member-affiliations.server";
import type { OrganizationDetail } from "~/lib/organizations/types";
import type { SubmissionRecord } from "~/lib/submissions/types";

export type ProfileTabsProps = {
  activeSection: string;
  isInitiative: boolean;
  isUmbrella: boolean;
  onSectionClick: ReturnType<typeof useProfileSectionNav>["handleSectionClick"];
};

export type EditableProfileSectionProps = {
  canEditProfile: boolean;
  organization: OrganizationDetail;
  text: string;
};

export type ProfileHeroProps = {
  areaLabel: string;
  isAuthenticated: boolean;
  isUmbrella: boolean;
  organization: OrganizationDetail;
};

export type ProfileActionsPanelProps = {
  handleShare: () => void;
  isAuthenticated: boolean;
  isCurator: boolean;
  isOwner: boolean;
  isSaved: boolean;
  organization: OrganizationDetail;
  shareStatus: "idle" | "copied" | "error";
};

export type AboutSectionProps = {
  areaLabel: string;
  canEditProfile: boolean;
  isCurator: boolean;
  isInitiative: boolean;
  organization: OrganizationDetail;
};

export type ProfileMapSectionProps = {
  areaLabel: string;
  canEditProfile: boolean;
  isInitiative: boolean;
  isUmbrella: boolean;
  locationEdit: SubmissionRecord | null;
  organization: OrganizationDetail;
};

export type UmbrellaSpacesPanelProps = {
  organization: OrganizationDetail;
};

export type OrganizationProfileProps = {
  canSeeAllAffiliations?: boolean;
  isAuthenticated?: boolean;
  isCurator?: boolean;
  isOwner?: boolean;
  isSaved?: boolean;
  locationEdit?: SubmissionRecord | null;
  memberAffiliation?: MemberAffiliation | null;
  organization: OrganizationDetail;
  publicAffiliationStats?: PublicMemberAffiliationStats;
};
