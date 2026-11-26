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

// Plain-language summary of `composeDiscoveryResults` and the
// `directory_listing_score` SQL function. Update `listOrderReviewedOn` whenever
// either changes.
export const listOrderReviewedOn = "2026-11-26";

// `points` mirrors the tier weights in `directory_listing_score`; `upTo` marks
// criteria that award part of their points.
export const listOrderCriteria: Array<{
  title: TKey;
  body: TKey;
  points: number;
  upTo?: boolean;
  fields?: Array<{ label: TKey; points: number }>;
}> = [
  {
    title: "Transparency order criterion 1 title",
    body: "Transparency order criterion 1 body",
    points: 256,
  },
  {
    title: "Transparency order criterion 3 title",
    body: "Transparency order criterion 3 body",
    points: 30,
  },
  {
    title: "Transparency order criterion 4 title",
    body: "Transparency order criterion 4 body",
    points: 50,
    upTo: true,
  },
  {
    title: "Transparency order criterion 5 title",
    body: "Transparency order criterion 5 body",
    points: 165,
    upTo: true,
    fields: [
      { label: "How to join", points: 100 },
      { label: "Transparency profile field: entrance criteria", points: 25 },
      { label: "Transparency profile field: description", points: 5 },
      { label: "Transparency profile field: short description", points: 5 },
      { label: "Transparency profile field: logo", points: 5 },
      { label: "Transparency profile field: photos", points: 5 },
      { label: "Transparency profile field: public location", points: 5 },
      { label: "Transparency profile field: website", points: 5 },
      { label: "Transparency profile field: email", points: 5 },
      { label: "Transparency profile field: phone", points: 5 },
    ],
  },
];

export const listOrderNotes: TKey[] = [
  "Transparency order note: search",
  "Transparency order note: networks",
  "Transparency order note: Kintrae listings",
  "Transparency order note: ties",
  "Transparency order note: refresh",
];

export const moneyUpdatedOn = "2026-10-19";

export const moneyReceived: Array<{ label: TKey; amountCents: number }> = [];

export const moneySpent: Array<{ label: TKey; detail: TKey; amountCents: number }> = [
  {
    label: "Transparency expense: domain",
    detail: "Transparency expense: domain detail",
    amountCents: 794,
  },
];
