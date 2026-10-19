import type en from "~/locales/en";

/** About page tabs, in display order. Also listed in the site footer. */
export const aboutTabs = [
  { id: "what-is-it", label: "What is it?" },
  { id: "join", label: "Join the team" },
  { id: "faqs", label: "FAQs" },
  { id: "manifesto", label: "Manifesto" },
  { id: "transparency", label: "Transparency" },
  { id: "support", label: "Support" },
] as const satisfies ReadonlyArray<{ id: string; label: keyof typeof en }>;

export type AboutTab = (typeof aboutTabs)[number]["id"];

const defaultAboutTab: AboutTab = "what-is-it";

export function parseAboutTab(value: string | null): AboutTab {
  return aboutTabs.find((tab) => tab.id === value)?.id ?? defaultAboutTab;
}

/** Unlocalized path that opens the About page on the given tab. */
export function getAboutTabPath(tab: AboutTab) {
  return tab === defaultAboutTab ? "/about" : `/about?tab=${tab}`;
}
