export const maxArchiveReasonLength = 1000;

/** Trims a curator's reason for disabling an organization; null when missing or too long. */
export function parseArchiveReason(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const reason = value.trim();

  return reason && reason.length <= maxArchiveReasonLength ? reason : null;
}
