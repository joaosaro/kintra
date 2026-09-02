import type { SubmissionFormValues } from "~/lib/submissions/types";
import type { SubmissionErrors } from "~/lib/submissions/validation";

export type SubmissionFormSectionProps = {
  errors: SubmissionErrors;
  values: SubmissionFormValues;
};
