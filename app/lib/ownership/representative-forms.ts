export type AddRepresentativeError =
  | "account_not_found"
  | "already_representative"
  | "email_required"
  | "failed"
  | "limit_reached";

export type RepresentativesActionResult =
  | { added: true }
  | { error: AddRepresentativeError | "leave_failed" | "remove_failed" };

export function parseRepresentativeEmail(value: FormDataEntryValue | null) {
  const email = String(value ?? "").trim();

  return /^[^\s@]+@[^\s@]+$/.test(email) ? email : null;
}

/** Reads add_organization_representative's status. */
export function addRepresentativeError(status: unknown): AddRepresentativeError | null {
  if (status === "added") {
    return null;
  }

  return status === "account_not_found" ||
    status === "already_representative" ||
    status === "limit_reached"
    ? status
    : "failed";
}
