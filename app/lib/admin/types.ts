import type { AppRole } from "~/lib/auth/user";

export type AdminDirectoryRoleFilter = AppRole | "all";

export type AdminDirectoryUser = {
  userId: string;
  displayName: string;
  email: string;
  role: AppRole;
  createdAt: string;
  lastRoleChangedAt: string | null;
};

export type AdminRoleAuditEntry = {
  id: string;
  targetUserId: string;
  targetDisplayName: string;
  targetEmail: string;
  previousRole: AppRole;
  newRole: AppRole;
  changedByUserId: string;
  changedByDisplayName: string;
  changedByEmail: string;
  createdAt: string;
};
