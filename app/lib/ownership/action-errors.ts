import type { MyOrganizationsActionError, OwnershipReviewActionError } from "./types";

export function isMyOrganizationsActionError(value: unknown): value is MyOrganizationsActionError {
  return (
    value === "relinquish_failed" ||
    value === "removal_duplicate" ||
    value === "removal_failed" ||
    value === "removal_reason"
  );
}

export function isOwnershipReviewActionError(value: unknown): value is OwnershipReviewActionError {
  return (
    value === "removal_confirmation" || value === "removal_failed" || value === "replace_selection"
  );
}
