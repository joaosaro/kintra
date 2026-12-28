/** Date of the switch and legal copy a member saw. Bump it when that copy changes. */
export const CONTACT_NOTICE_VERSION = "2026-12-28";

export type ContactPreferences = {
  invitations: boolean;
  reminders: boolean;
};

export type ContactPreferenceEvent = {
  created_at: string;
  enabled: boolean;
  kind: string;
};

const defaults: ContactPreferences = { invitations: false, reminders: true };
const kinds = ["reminders", "invitations"] as const;

/** The latest event of each kind wins. No event means the default. */
export function resolveContactPreferences(
  events: readonly ContactPreferenceEvent[],
): ContactPreferences {
  const preferences = { ...defaults };
  const oldestFirst = [...events].sort(
    (left, right) => Date.parse(left.created_at) - Date.parse(right.created_at),
  );

  for (const event of oldestFirst) {
    const kind = kinds.find((candidate) => candidate === event.kind);

    if (kind) {
      preferences[kind] = event.enabled;
    }
  }

  return preferences;
}

/** An unchecked box is absent from the form, so absent means off. */
export function getContactPreferenceChanges(current: ContactPreferences, formData: FormData) {
  return kinds
    .map((kind) => ({ enabled: formData.has(kind), kind }))
    .filter((change) => change.enabled !== current[change.kind]);
}
