import { useTranslation } from "react-i18next";
import { useFetcher } from "react-router";

import { Icon } from "~/components/icons";
import { Button, ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./user-profile.css";

import type {
  MemberAffiliatedOrganization,
  MemberAffiliationRelationship,
} from "~/lib/member-affiliations/member-affiliations.server";

export type MemberAffiliationsListProps = {
  affiliations: MemberAffiliatedOrganization[];
};

const relationshipLabels = {
  interested: "Interested",
  member: "Member",
  supporter: "Supporter",
} as const satisfies Record<MemberAffiliationRelationship, string>;

export function MemberAffiliationsList({ affiliations }: MemberAffiliationsListProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const fetcher = useFetcher();

  return (
    <section className={styles.affiliations} aria-labelledby="member-affiliations-title">
      <div className={styles.sectionHeader}>
        <p className={styles.eyebrow}>{t("My connections")}</p>
        <h2 id="member-affiliations-title">{t("Organization connections")}</h2>
        <p>{t("You control whether each connection is visible on the organization page.")}</p>
      </div>
      {affiliations.length === 0 ? (
        <p className={styles.emptyState}>{t("No organization connections yet.")}</p>
      ) : (
        <div className={styles.affiliationList}>
          {affiliations.map((affiliation) => (
            <div className={styles.affiliationItem} key={affiliation.id}>
              <div>
                <p className={styles.affiliationMeta}>
                  {t(relationshipLabels[affiliation.relationship])} /{" "}
                  {affiliation.visibility === "organization_page"
                    ? t("Shown on organization")
                    : t("Private")}
                </p>
                <h3>{affiliation.name}</h3>
                <p className={styles.affiliationLocation}>
                  {[affiliation.neighborhood, affiliation.city].filter(Boolean).join(", ")}
                </p>
              </div>
              <div className={styles.affiliationActions}>
                <ButtonLink size="sm" to={localizedPath(`/organizations/${affiliation.slug}`)}>
                  {t("View profile")}
                </ButtonLink>
                <ButtonLink size="sm" to={localizedPath(`/organizations/${affiliation.slug}`)}>
                  {t("Edit")}
                </ButtonLink>
                <fetcher.Form
                  method="post"
                  action={localizedPath(`/organizations/${affiliation.slug}`)}
                >
                  <input type="hidden" name="intent" value="remove-affiliation" />
                  <Button size="sm" type="submit" variant="danger">
                    <Icon name="x" />
                    {t("Remove")}
                  </Button>
                </fetcher.Form>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
