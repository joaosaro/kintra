import type { CategoryIcon, CategoryPalette } from "./presets";
import type { SupportedLocale } from "~/lib/i18n";

/** Stable category id stored on organizations and community ideas, e.g. "education". */
export type CategoryKey = string;

/** A category as stored in `public.categories`. */
export type CategoryRecord = {
  key: CategoryKey;
  names: Record<SupportedLocale, string>;
  icon: CategoryIcon;
  palette: CategoryPalette;
  position: number;
};

/** A category ready to render in one locale. */
export type Category = {
  key: CategoryKey;
  label: string;
  icon: CategoryIcon;
  palette: CategoryPalette;
  tone: string;
  text: string;
};

export type CategoryUsage = {
  organizations: number;
  ideas: number;
};
