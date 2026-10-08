export type ProfileCompletionItemId =
  | "description"
  | "entranceCriteria"
  | "howToJoin"
  | "logo"
  | "contact"
  | "location"
  | "photos"
  | "publicPosition"
  | "religiousAffiliation";

export type ProfileCompletionInput = {
  /** Set to false when the person filling the profile cannot upload a logo. */
  canAddLogo?: boolean;
  /** Set to true when the person can edit the politics and religion disclosures (curators). */
  canEditDisclosures?: boolean;
  city?: string | null;
  contactEmail?: string | null;
  description?: string | null;
  entranceCriteria?: string | null;
  hasLogo?: boolean;
  howToJoin?: string | null;
  photoCount?: number;
  publicPositionStatus?: string | null;
  religiousAffiliationStatus?: string | null;
  websiteUrl?: string | null;
};

export type ProfileCompletionItem = {
  done: boolean;
  id: ProfileCompletionItemId;
  key: boolean;
  weight: number;
};

export type ProfileCompletion = {
  items: ProfileCompletionItem[];
  keyItemsDone: boolean;
  nextItem: ProfileCompletionItem | null;
  percent: number;
};

const itemDefinitions: Array<{ id: ProfileCompletionItemId; key: boolean; weight: number }> = [
  { id: "howToJoin", key: true, weight: 30 },
  { id: "description", key: true, weight: 25 },
  { id: "entranceCriteria", key: true, weight: 15 },
  { id: "logo", key: false, weight: 10 },
  { id: "contact", key: false, weight: 10 },
  { id: "location", key: false, weight: 5 },
  { id: "photos", key: false, weight: 5 },
  { id: "publicPosition", key: false, weight: 2 },
  { id: "religiousAffiliation", key: false, weight: 2 },
];

/** Photos needed to count the gallery as filled in. */
const minPhotos = 2;

function hasText(value: string | null | undefined) {
  return Boolean(value?.trim());
}

export function getProfileCompletion(input: ProfileCompletionInput): ProfileCompletion {
  const done: Record<ProfileCompletionItemId, boolean> = {
    contact: hasText(input.contactEmail) || hasText(input.websiteUrl),
    description: hasText(input.description),
    entranceCriteria: hasText(input.entranceCriteria),
    howToJoin: hasText(input.howToJoin),
    location: hasText(input.city),
    logo: input.hasLogo === true,
    photos: (input.photoCount ?? 0) >= minPhotos,
    publicPosition: hasText(input.publicPositionStatus),
    religiousAffiliation: hasText(input.religiousAffiliationStatus),
  };
  const items = itemDefinitions
    .filter((definition) => definition.id !== "logo" || input.canAddLogo !== false)
    .filter(
      (definition) =>
        (definition.id !== "publicPosition" && definition.id !== "religiousAffiliation") ||
        input.canEditDisclosures === true,
    )
    .map((definition) => ({ ...definition, done: done[definition.id] }));
  const totalWeight = items.reduce((total, item) => total + item.weight, 0);
  const doneWeight = items.reduce((total, item) => total + (item.done ? item.weight : 0), 0);

  return {
    items,
    keyItemsDone: items.every((item) => !item.key || item.done),
    nextItem: items.find((item) => !item.done) ?? null,
    percent: Math.round((doneWeight / totalWeight) * 100),
  };
}
