import type { OrganizationType } from "~/lib/organizations/types";
import type { SubmissionLogo, SubmissionPhoto, SubmissionRecord } from "~/lib/submissions/types";

export type EditableSubmission = Omit<SubmissionRecord, "organizationType"> & {
  organizationType: OrganizationType | null;
};

export type OrganizationEditErrors = Partial<Record<string, string>>;

export type OrganizationEditMedia = {
  logo: SubmissionLogo | null;
  photos: SubmissionPhoto[];
};
