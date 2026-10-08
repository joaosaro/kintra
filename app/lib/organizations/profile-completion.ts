export type ProfileCompletionItemId =
  | "description"
  | "entranceCriteria"
  | "logo"
  | "contact"
  | "location"
  | "category";

export type ProfileCompletionInput = {
  /** Set to false when the person filling the profile cannot upload a logo. */
  canAddLogo?: boolean;
  category?: string | null;
  city?: string | null;
  contactEmail?: string | null;
  description?: string | null;
  entranceCriteria?: string | null;
  hasLogo?: boolean;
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
  { id: "description", key: true, weight: 30 },
  { id: "entranceCriteria", key: true, weight: 30 },
  { id: "logo", key: false, weight: 10 },
  { id: "contact", key: false, weight: 10 },
  { id: "location", key: false, weight: 10 },
  { id: "category", key: false, weight: 10 },
];

function hasText(value: string | null | undefined) {
  return Boolean(value?.trim());
}

export function getProfileCompletion(input: ProfileCompletionInput): ProfileCompletion {
  const done: Record<ProfileCompletionItemId, boolean> = {
    category: hasText(input.category) && input.category !== "other",
    contact: hasText(input.contactEmail) || hasText(input.websiteUrl),
    description: hasText(input.description),
    entranceCriteria: hasText(input.entranceCriteria),
    location: hasText(input.city),
    logo: input.hasLogo === true,
  };
  const items = itemDefinitions
    .filter((definition) => definition.id !== "logo" || input.canAddLogo !== false)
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
