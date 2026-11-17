import { useTranslation } from "react-i18next";
import { useFetcher } from "react-router";

import { Icon } from "~/components/icons";
import { Button } from "~/components/ui/button";
import { LegalLinks } from "~/features/legal/components/legal-links";

import * as styles from "./organization-profile.css";

import type {
  MemberAffiliation,
  MemberAffiliationRelationship,
} from "~/lib/member-affiliations/member-affiliations.server";

type ActionData = {
  affiliation?: MemberAffiliation | null;
};

export type MemberAffiliationControlProps = {
  affiliation: MemberAffiliation | null;
};

const relationshipOptions: MemberAffiliationRelationship[] = ["member", "supporter", "interested"];

const relationshipLabels = {
  interested: "Interested",
  member: "Member",
  supporter: "Supporter",
} as const satisfies Record<MemberAffiliationRelationship, string>;

const selectedLabels = {
  interested: "Interested",
  member: "Proudly member",
  supporter: "Supporter",
} as const satisfies Record<MemberAffiliationRelationship, string>;

function getOptimisticAffiliation(
  fetcher: { data?: ActionData; formData?: FormData },
  fallback: MemberAffiliation | null,
) {
  const intent = fetcher.formData?.get("intent");

  if (intent === "remove-affiliation") {
    return null;
  }

  if (intent === "set-affiliation") {
    const relationship = String(fetcher.formData?.get("relationship") ?? "");

    if (relationshipOptions.includes(relationship as MemberAffiliationRelationship)) {
      return {
        relationship: relationship as MemberAffiliationRelationship,
        visibility: "organization_page" as const,
      };
    }
  }

  return fetcher.data && "affiliation" in fetcher.data
    ? (fetcher.data.affiliation ?? null)
    : fallback;
}

export function MemberAffiliationControl({ affiliation }: MemberAffiliationControlProps) {
  const { t } = useTranslation();
  const fetcher = useFetcher<ActionData>();
  const optimisticAffiliation = getOptimisticAffiliation(fetcher, affiliation);
  const selectedRelationship = optimisticAffiliation?.relationship ?? "interested";
  const label = optimisticAffiliation
    ? t(selectedLabels[optimisticAffiliation.relationship])
    : t("Know this place?");

  return (
    <section className={styles.connectionComposer} aria-labelledby="connection-composer-title">
      <div className={styles.connectionComposerHeader}>
        <div>
          <p>{t("Your connection")}</p>
          <h2 id="connection-composer-title">{label}</h2>
        </div>
        {optimisticAffiliation ? <span>{t("Connected")}</span> : null}
      </div>
      <p className={styles.connectionComposerIntro}>
        {t("Your name, photo and connection are visible to anyone signed in to Kintrae.")}
      </p>
      <details className={styles.connectionComposerDisclosure}>
        <summary>
          <span>{optimisticAffiliation ? t("Edit") : t("Add connection")}</span>
          <Icon name="chevron-down" />
        </summary>
        <fetcher.Form method="post" className={styles.affiliationForm}>
          <fieldset className={styles.affiliationChoiceGroup}>
            <legend>{t("Relationship")}</legend>
            <div className={styles.affiliationChoiceGrid}>
              {relationshipOptions.map((relationship) => (
                <label key={relationship}>
                  <input
                    type="radio"
                    name="relationship"
                    value={relationship}
                    defaultChecked={selectedRelationship === relationship}
                  />
                  <span>{t(relationshipLabels[relationship])}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <LegalLinks pages={["privacy", "terms", "data-rights"]} />
          <div className={styles.affiliationFormActions}>
            {/* The first submit button is the form's default, so Enter saves rather than removes. */}
            <Button fullWidth type="submit" name="intent" value="set-affiliation" variant="primary">
              {optimisticAffiliation ? t("Update my connection") : t("Add me here")}
            </Button>
            {optimisticAffiliation ? (
              <Button
                fullWidth
                type="submit"
                name="intent"
                value="remove-affiliation"
                variant="danger"
              >
                {t("Remove connection")}
              </Button>
            ) : null}
          </div>
        </fetcher.Form>
      </details>
    </section>
  );
}
