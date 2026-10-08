import type { SupportCategory } from "~/lib/support/support";
import type { teamJoinInterests } from "~/lib/team/team-join";
import type en from "~/locales/en";

export type TKey = keyof typeof en;

export const manifestoParagraphs: TKey[] = [
  "About manifesto paragraph 1",
  "About manifesto paragraph 2",
  "About manifesto paragraph 3",
  "About manifesto paragraph 4",
  "About manifesto paragraph 5",
];

export const faqs: Array<{ question: TKey; answer: TKey }> = [
  {
    question: "FAQ: What counts as a space or initiative on Kintrae?",
    answer: "FAQ: A space or initiative must be open outward.",
  },
  {
    question: "FAQ: What is a space?",
    answer: "FAQ: A space is primarily a place people can go to.",
  },
  {
    question: "FAQ: What is an initiative?",
    answer:
      "FAQ: An initiative is primarily an organization, practice, program, network, or project that is open beyond its organizing core.",
  },
  {
    question: "FAQ: What is excluded from Kintrae?",
    answer: "FAQ: Examples of communities that are excluded from Kintrae.",
  },
  {
    question: "FAQ: What are some examples of spaces that fit Kintrae?",
    answer: "FAQ: Examples of spaces that fit Kintrae.",
  },
  {
    question: "FAQ: What are some examples of initiatives that fit Kintrae?",
    answer: "FAQ: Examples of initiatives that fit Kintrae.",
  },
];

export const introSteps: Array<{
  icon: "map-pin" | "search" | "bookmark";
  title: TKey;
  body: TKey;
}> = [
  {
    icon: "map-pin",
    title: "About intro step 1 title",
    body: "About intro step 1 body",
  },
  {
    icon: "search",
    title: "About intro step 2 title",
    body: "About intro step 2 body",
  },
  {
    icon: "bookmark",
    title: "About intro step 3 title",
    body: "About intro step 3 body",
  },
];

export const supportCategoryLabels: Record<SupportCategory, TKey> = {
  account: "Support category: Account",
  bug: "Support category: Bug",
  listing_issue: "Support category: Listing issue",
  other: "Support category: Other",
  suggestion: "Support category: Suggestion",
};

export const joinInterestLabels: Record<(typeof teamJoinInterests)[number], TKey> = {
  curation: "Curators",
  developers: "Developers",
  product: "Product manager",
  social_media: "Social media",
  ux_design: "UX design",
};

export const slackWorkspaceUrl = "https://kintrae.slack.com";

export const slackChannels = {
  feedback: "https://kintrae.slack.com/archives/C0C7P041M8E",
  joinTheTeam: "https://kintrae.slack.com/archives/C0C79EL1M4P",
  reportBugs: "https://kintrae.slack.com/archives/C0C7KGSHGER",
} as const;
