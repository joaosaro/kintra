export type OrganizationContactValues = {
  contactEmail: string;
  sourceUrl: string | null;
  submitterRelationship: string;
  supportingNote: string | null;
  websiteUrl: string;
};

export type OrganizationContactErrors = {
  contactEmail?: string;
  evidence?: string;
  sourceUrl?: string;
  submitterRelationship?: string;
  websiteUrl?: string;
};

export type SourceFieldsProps = {
  errors: OrganizationContactErrors;
  values: OrganizationContactValues;
};

export type OrganizationContactFieldsProps = {
  errors: OrganizationContactErrors;
  showSubmissionContext: boolean;
  sourceFieldsetClassName?: string;
  values: OrganizationContactValues;
};
