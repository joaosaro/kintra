import { useTranslation } from "react-i18next";

import { SiteHeader } from "~/components/site-header";
import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import { AddRepresentativeForm } from "./add-representative-form";
import * as styles from "./ownership-page.css";
import { RepresentativeCard } from "./representative-card";

import type { RepresentativesActionResult } from "~/lib/ownership/representative-forms";
import type { ClaimRepresentative } from "~/lib/ownership/types";

export type RepresentativesPageProps = {
  isCurator: boolean;
  isRepresentative: boolean;
  organization: { name: string; slug: string };
  representatives: ClaimRepresentative[];
  result: RepresentativesActionResult | null;
  viewerUserId: string;
};

export function RepresentativesPage({
  isCurator,
  isRepresentative,
  organization,
  representatives,
  result,
  viewerUserId,
}: RepresentativesPageProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>{organization.name}</p>
          <h1 className={styles.title}>{t("Representatives")}</h1>
          <p className={styles.intro}>
            {isRepresentative
              ? t("Everyone here has the same access to this profile.")
              : t("As a curator, you can add or remove who manages this profile.")}
          </p>
          <div className={styles.actions}>
            <ButtonLink to={localizedPath(`/organizations/${organization.slug}`)}>
              {t("View profile")}
            </ButtonLink>
          </div>
        </header>
        <section className={styles.section}>
          <h2>{t("Add representative")}</h2>
          <AddRepresentativeForm result={result} />
        </section>
        <section className={styles.section}>
          <h2>{t("Current representatives")}</h2>
          {representatives.length === 0 ? (
            <p className={styles.muted}>{t("No one represents this organization yet.")}</p>
          ) : (
            <div className={styles.list}>
              {representatives.map((representative) => (
                <RepresentativeCard
                  canRemove={isCurator}
                  isLast={representatives.length === 1}
                  isViewer={representative.userId === viewerUserId}
                  key={representative.userId}
                  representative={representative}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
