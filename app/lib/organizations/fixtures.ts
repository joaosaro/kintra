import type { TagKey } from "./types";
import type en from "~/locales/en";

type TranslationKey = keyof typeof en;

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
