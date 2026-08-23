export const teamJoinInterests = [
  "developers",
  "ux_design",
  "product",
  "social_media",
  "curation",
] as const;

export type TeamJoinInterest = (typeof teamJoinInterests)[number];

export type TeamJoinStatus = "new" | "contacted" | "closed";

export type TeamJoinRequest = {
  id: string;
  userId: string;
  displayName: string;
  email: string;
  interests: TeamJoinInterest[];
  message: string;
  status: TeamJoinStatus;
  createdAt: string;
  updatedAt: string;
};
