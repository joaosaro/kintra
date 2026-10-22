export type OwnerAssignmentError =
  | "account_not_found"
  | "already_owned"
  | "email_required"
  | "failed"
  | "reason_required";

export type OwnerAssignmentResult = {
  error?: OwnerAssignmentError;
  organizationId: string;
  /** Set when the assignment succeeded. */
  organizationName?: string;
};

export type UnownedOrganization = {
  city: string;
  id: string;
  name: string;
  neighborhood: string;
  slug: string;
};

/** Reads one row's "Assign representative" form on the ownership review page. */
export function parseOwnerAssignment(
  formData: FormData,
):
  | { email: string; error?: never; organizationId: string; reason: string }
  | { error: OwnerAssignmentError; organizationId: string } {
  const organizationId = String(formData.get("organizationId") ?? "");
  const email = String(formData.get("ownerEmail") ?? "").trim();
  const reason = String(formData.get("ownerReason") ?? "").trim();

  if (!email) {
    return { error: "email_required", organizationId };
  }

  if (!reason) {
    return { error: "reason_required", organizationId };
  }

  return { email, organizationId, reason };
}

/** Maps assign_organization_owner's exceptions to form errors. */
export function ownerAssignmentErrorFromMessage(message: string): OwnerAssignmentError {
  if (message.includes("No account uses that email")) {
    return "account_not_found";
  }

  if (message.includes("Organization already has an owner")) {
    return "already_owned";
  }

  if (message.includes("A reason is required")) {
    return "reason_required";
  }

  return "failed";
}
