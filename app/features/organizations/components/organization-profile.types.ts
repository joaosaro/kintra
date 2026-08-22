import type { useProfileSectionNav } from "~/features/organizations/hooks/use-profile-section-nav";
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
  handleShare: () => void;
  isAuthenticated: boolean;
  isSaved: boolean;
  isUmbrella: boolean;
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
  isAuthenticated?: boolean;
  isCurator?: boolean;
  isOwner?: boolean;
  isSaved?: boolean;
  locationEdit?: SubmissionRecord | null;
  organization: OrganizationDetail;
};
