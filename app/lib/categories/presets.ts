/**
 * Preset looks a category can use. Curators pick an icon and a palette by id;
 * the database stores only the ids (`categories.icon`, `categories.palette`).
 * Adding a preset is a code change; removing one requires moving every
 * category that uses it first.
 */

export const categoryIcons = [
  "sprout",
  "sun",
  "waves",
  "house",
  "people",
  "bicycle",
  "swing",
  "heart",
  "ball",
  "clock",
  "paw",
  "book",
  "music",
] as const;

export type CategoryIcon = (typeof categoryIcons)[number];

export type CategoryColors = {
  /** Soft background: map pins, marks, illustrations. */
  tone: string;
  /** Foreground on `tone` and category text on the page background. */
  text: string;
};

export const categoryPalettes = {
  green: { tone: "#c4dfb5", text: "#3e7c38" },
  coral: { tone: "#f5b29e", text: "#b94f34" },
  teal: { tone: "#a9cfdd", text: "#246d80" },
  amber: { tone: "#f4cd67", text: "#805900" },
  violet: { tone: "#c9abe9", text: "#664299" },
  sage: { tone: "#bfd9b7", text: "#3d7042" },
  pink: { tone: "#f4b6d2", text: "#9b315f" },
  rose: { tone: "#ea82a5", text: "#9d294f" },
  blue: { tone: "#a9c4ed", text: "#315a99" },
  mauve: { tone: "#c9bdcd", text: "#625867" },
  tan: { tone: "#e2c4a0", text: "#7a5230" },
  orange: { tone: "#f6c48f", text: "#8a4b0f" },
  slate: { tone: "#c3ccd6", text: "#3f4b59" },
  lime: { tone: "#d8e59a", text: "#566318" },
} as const satisfies Record<string, CategoryColors>;

export type CategoryPalette = keyof typeof categoryPalettes;

export const categoryPaletteIds = Object.keys(categoryPalettes) as CategoryPalette[];

export const fallbackCategoryIcon: CategoryIcon = "clock";

export const fallbackCategoryPalette: CategoryPalette = "mauve";

export function isCategoryIcon(value: unknown): value is CategoryIcon {
  return typeof value === "string" && (categoryIcons as readonly string[]).includes(value);
}

export function isCategoryPalette(value: unknown): value is CategoryPalette {
  return typeof value === "string" && Object.hasOwn(categoryPalettes, value);
}
