export type CategoryKey =
  | "food"
  | "culture"
  | "environment"
  | "housing"
  | "education"
  | "mobility"
  | "health"
  | "other";

export type Category = {
  key: CategoryKey;
  label: keyof typeof import("~/locales/en").default;
  tone: string;
  text: string;
};

export type OrganizationSummary = {
  slug: string;
  name: string;
  primaryCategory: CategoryKey;
  categories: string[];
  neighborhood: string;
  city: string;
  shortDescription: string;
  distanceLabel?: string;
  location: {
    latitude: number;
    longitude: number;
  };
};

export type OrganizationDetail = OrganizationSummary & {
  acronym: string;
  description: string;
  activityLabel?: string;
  hoursLabel?: string;
  address: string;
  postalCode: string;
  websiteUrl: string;
  email: string;
  phone: string;
  tags: string[];
  quote: string;
  activities: Array<{
    id: string;
    dateLabel: string;
    timeLabel: string;
    title: string;
    description: string;
    imageTone: "brunch" | "jars" | "clothes";
  }>;
  supportOptions: Array<{
    id: string;
    title: string;
    description: string;
    category: CategoryKey;
  }>;
  recommendations: Array<{
    slug: string;
    name: string;
    category: CategoryKey;
    categoryLabel: string;
    neighborhood: string;
    distanceLabel: string;
  }>;
};

export type OrganizationFilters = {
  query?: string;
  category?: CategoryKey | "all";
};
