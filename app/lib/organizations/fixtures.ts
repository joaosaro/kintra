import type { Category } from "./types";

export const categories: Category[] = [
  { key: "food", label: "Food", tone: "#c4dfb5", text: "#3e7c38" },
  { key: "culture", label: "Art and Culture", tone: "#f5b29e", text: "#b94f34" },
  { key: "environment", label: "Environment", tone: "#a9cfdd", text: "#246d80" },
  { key: "housing", label: "Housing", tone: "#f4cd67", text: "#805900" },
  { key: "education", label: "Education", tone: "#c9abe9", text: "#664299" },
  { key: "mobility", label: "Mobility", tone: "#bfd9b7", text: "#3d7042" },
  { key: "health", label: "Health", tone: "#ea82a5", text: "#9d294f" },
  { key: "other", label: "Other", tone: "#c9bdcd", text: "#625867" },
];

export const getCategory = (key: import("./types").OrganizationDetail["primaryCategory"]) =>
  categories.find((category) => category.key === key) ?? categories[7];
