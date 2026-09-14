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
    const visibility = String(fetcher.formData?.get("visibility") ?? "");

    if (relationshipOptions.includes(relationship as MemberAffiliationRelationship)) {
      return {
        relationship: relationship as MemberAffiliationRelationship,
        visibility: visibility === "private" ? "private" : ("organization_page" as const),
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
  const selectedVisibility = optimisticAffiliation?.visibility ?? "organization_page";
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
        {t(
          "Add yourself here if this is part of your world. Show up for others, or keep it just for you.",
        )}
      </p>
      <details className={styles.connectionComposerDisclosure}>
        <summary>
          <span>{optimisticAffiliation ? t("Edit") : t("Add connection")}</span>
          <Icon name="chevron-down" />
        </summary>
        <fetcher.Form method="post" className={styles.affiliationForm}>
          <input type="hidden" name="intent" value="set-affiliation" />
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
          <fieldset className={styles.visibilityChoiceGroup}>
            <legend>{t("Visibility")}</legend>
            <label>
              <input
                type="radio"
                name="visibility"
                value="private"
                aria-label={t("Private")}
                defaultChecked={selectedVisibility === "private"}
              />
              <span>
                <strong>{t("Private")}</strong>
                <small>{t("Hidden from public visitors")}</small>
              </span>
            </label>
            <label>
              <input
                type="radio"
                name="visibility"
                value="organization_page"
                aria-label={t("Show on this organization")}
                defaultChecked={selectedVisibility === "organization_page"}
              />
              <span>
                <strong>{t("Show on this organization")}</strong>
                <small>{t("Let others spot a familiar face")}</small>
              </span>
            </label>
          </fieldset>
          <p>{t("A small public nod, not official proof or management access.")}</p>
          <LegalLinks pages={["privacy", "terms", "data-rights"]} />
          <div className={styles.affiliationFormActions}>
            <Button type="submit" variant="primary">
              {optimisticAffiliation ? t("Update my connection") : t("Add me here")}
            </Button>
          </div>
        </fetcher.Form>
        {optimisticAffiliation ? (
          <fetcher.Form method="post" className={styles.affiliationRemoveForm}>
            <input type="hidden" name="intent" value="remove-affiliation" />
            <Button type="submit" variant="danger">
              {t("Remove connection")}
            </Button>
          </fetcher.Form>
        ) : null}
      </details>
    </section>
  );
}
