import type { Category, CategoryKey, TagKey } from "./types";
import type en from "~/locales/en";

type TranslationKey = keyof typeof en;

export const categories: Category[] = [
  { key: "food", label: "Food", tone: "#c4dfb5", text: "#3e7c38" },
  { key: "culture", label: "Art and Culture", tone: "#f5b29e", text: "#b94f34" },
  { key: "environment", label: "Environment", tone: "#a9cfdd", text: "#246d80" },
  { key: "housing", label: "Housing", tone: "#f4cd67", text: "#805900" },
  { key: "education", label: "Education", tone: "#c9abe9", text: "#664299" },
  { key: "mobility", label: "Mobility", tone: "#bfd9b7", text: "#3d7042" },
  { key: "leisure", label: "Leisure", tone: "#f4b6d2", text: "#9b315f" },
  { key: "health", label: "Health", tone: "#ea82a5", text: "#9d294f" },
  { key: "sports", label: "Sports", tone: "#a9c4ed", text: "#315a99" },
  { key: "other", label: "Other", tone: "#c9bdcd", text: "#625867" },
];

export const getCategory = (key: CategoryKey) =>
  categories.find((category) => category.key === key) ?? categories[categories.length - 1];

/** Translation key for a stored category value (organizations store keys like "education"). */
export const getCategoryLabel = (value: string) => getCategory(value as CategoryKey).label;

export const predefinedTags: Array<{
  key: TagKey;
  label: TranslationKey;
}> = [
  { key: "volunteering", label: "Volunteering" },
  { key: "family-friendly", label: "Family-friendly" },
  { key: "children", label: "Children" },
  { key: "elderly", label: "Elderly" },
  { key: "accessible", label: "Accessible" },
  { key: "lgbtqia-plus", label: "LGBTQIA+" },
  { key: "migrant-friendly", label: "Migrant-friendly" },
  { key: "english-speaking", label: "English-speaking" },
  { key: "portuguese-speaking", label: "Portuguese-speaking" },
  { key: "women-led", label: "Women-led" },
  { key: "open-to-new-members", label: "Open to new members" },
  { key: "recurring-events", label: "Recurring events" },
  { key: "mutual-aid", label: "Mutual aid" },
  { key: "workshops", label: "Workshops" },
  { key: "advocacy", label: "Advocacy" },
  { key: "political", label: "Political" },
  { key: "faith-based", label: "Faith-based" },
  { key: "cooperative", label: "Cooperative" },
  { key: "informal-collective", label: "Informal collective" },
  { key: "registered-association", label: "Registered association" },
  { key: "nature", label: "Nature" },
  { key: "cultural", label: "Cultural" },
  { key: "sports", label: "Sports" },
  { key: "mobility", label: "Mobility" },
];
