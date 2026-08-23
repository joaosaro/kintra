import { useCallback, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";

import { usePortaledPopover } from "~/components/ui/popover/use-portaled-popover";

import { FilterOptionGroup } from "./filter-option-group";
import * as styles from "./results-panel.css";

import type {
  DiscoveryOrganizationLegalFormFilter,
  DiscoveryPublicPositionFilter,
  DiscoveryReligiousAffiliationFilter,
} from "~/lib/discovery/types";
import type { UmbrellaStructureFilter } from "~/lib/organizations/types";

const legalFormOptions: DiscoveryOrganizationLegalFormFilter[] = [
  "all",
  "association",
  "cooperative",
  "informal",
  "not_specified",
];

const umbrellaOptions: UmbrellaStructureFilter[] = [
  "all",
  "independent",
  "part_of_umbrella",
];

const publicPositionOptions: DiscoveryPublicPositionFilter[] = [
  "all",
  "neutral",
  "unofficial_tendency",
  "official_alignment",
  "undisclosed",
];

const religiousAffiliationOptions: DiscoveryReligiousAffiliationFilter[] = [
  "all",
  "non_religious",
  "faith_based",
  "official_affiliation",
  "undisclosed",
];

type MoreFiltersChipProps = {
  organizationLegalForm: DiscoveryOrganizationLegalFormFilter;
  umbrellaStructure: UmbrellaStructureFilter;
  publicPositionStatus: DiscoveryPublicPositionFilter;
  religiousAffiliationStatus: DiscoveryReligiousAffiliationFilter;
  onOrganizationLegalFormChange: (value: DiscoveryOrganizationLegalFormFilter) => void;
  onUmbrellaStructureChange: (value: UmbrellaStructureFilter) => void;
  onPublicPositionStatusChange: (value: DiscoveryPublicPositionFilter) => void;
  onReligiousAffiliationStatusChange: (value: DiscoveryReligiousAffiliationFilter) => void;
};

type TranslateLabel = (key: string) => string;

function getLegalFormLabel(
  value: DiscoveryOrganizationLegalFormFilter,
  t: TranslateLabel,
) {
  switch (value) {
    case "association":
      return t("Association");
    case "cooperative":
      return t("Cooperative");
    case "informal":
      return t("Informal");
    case "not_specified":
      return t("Not specified");
    default:
      return t("Any legal form");
  }
}

function getUmbrellaLabel(
  value: UmbrellaStructureFilter,
  t: TranslateLabel,
) {
  switch (value) {
    case "independent":
      return t("Single-space organizations");
    case "part_of_umbrella":
      return t("Multi-space organizations");
    default:
      return t("Any structure");
  }
}

function getPublicPositionLabel(
  value: DiscoveryPublicPositionFilter,
  t: TranslateLabel,
) {
  switch (value) {
    case "neutral":
      return t("Neutral across major political alignments");
    case "unofficial_tendency":
      return t("Possible unofficial political tendency");
    case "official_alignment":
      return t("Has stated political alignment");
    case "undisclosed":
      return t("No political statement listed");
    default:
      return t("Any political statement");
  }
}

function getReligiousAffiliationLabel(
  value: DiscoveryReligiousAffiliationFilter,
  t: TranslateLabel,
) {
  switch (value) {
    case "non_religious":
      return t("No religious affiliation");
    case "faith_based":
      return t("Faith-based");
    case "official_affiliation":
      return t("Official religious affiliation");
    case "undisclosed":
      return t("No religious affiliation listed");
    default:
      return t("Any religious affiliation");
  }
}

export function MoreFiltersChip({
  organizationLegalForm,
  umbrellaStructure,
  publicPositionStatus,
  religiousAffiliationStatus,
  onOrganizationLegalFormChange,
  onUmbrellaStructureChange,
  onPublicPositionStatusChange,
  onReligiousAffiliationStatusChange,
}: MoreFiltersChipProps) {
  const { t } = useTranslation();
  const translateLabel = t as TranslateLabel;
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closePopover = useCallback(() => setOpen(false), []);
  const { frame: dialogFrame, portalReady } = usePortaledPopover({
    dialogRef,
    onClose: closePopover,
    open,
    triggerRef,
  });
  const sections = useMemo(
    () => [
      { id: "filter-legal-form", label: t("Legal form") },
      { id: "filter-structure", label: t("Structure") },
      { id: "filter-political", label: t("Political statement") },
      { id: "filter-religious", label: t("Religious affiliation") },
    ],
    [t],
  );
  const activeCount = useMemo(
    () =>
      [
        organizationLegalForm !== "all",
        umbrellaStructure !== "all",
        publicPositionStatus !== "all",
        religiousAffiliationStatus !== "all",
      ].filter(Boolean).length,
    [
      organizationLegalForm,
      umbrellaStructure,
      publicPositionStatus,
      religiousAffiliationStatus,
    ],
  );

  function clear() {
    onOrganizationLegalFormChange("all");
    onUmbrellaStructureChange("all");
    onPublicPositionStatusChange("all");
    onReligiousAffiliationStatusChange("all");
  }

  function scrollToSection(id: string) {
    const container = dialogRef.current?.querySelector<HTMLElement>(`#${id}`);

    container?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const popover = open ? (
    <>
      <button
        aria-label={t("Close")}
        className={styles.popoverBackdrop}
        onClick={closePopover}
        type="button"
      />
      <div
        className={`${styles.popover} ${styles.filtersPopover} ${styles.portaledPopover}`}
        role="dialog"
        aria-modal="true"
        aria-label={t("More filters")}
        ref={dialogRef}
        tabIndex={-1}
        style={
          dialogFrame
            ? {
                top: dialogFrame.top,
                left: dialogFrame.left,
                width: dialogFrame.width,
                maxHeight: dialogFrame.maxHeight,
              }
            : undefined
        }
      >
        <div className={styles.filtersPopoverHeader}>
          <div>
            <strong>{t("More filters")}</strong>
            <p>{t("Refine the directory without losing the main map context.")}</p>
          </div>
          <button type="button" className={styles.filterResetButton} onClick={clear}>
            {t("Clear filters")}
          </button>
        </div>
        <div className={styles.filtersPopoverNav} aria-label={t("Filter sections")}>
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              className={styles.filterNavButton}
              onClick={() => scrollToSection(section.id)}
            >
              {section.label}
            </button>
          ))}
        </div>
        <div className={styles.filtersPopoverBody}>
          <FilterOptionGroup
            id="filter-legal-form"
            title={t("Legal form")}
            options={legalFormOptions}
            selected={organizationLegalForm}
            onChange={onOrganizationLegalFormChange}
            getLabel={(value) => getLegalFormLabel(value, translateLabel)}
          />
          <FilterOptionGroup
            id="filter-structure"
            title={t("Organization structure")}
            options={umbrellaOptions}
            selected={umbrellaStructure}
            onChange={onUmbrellaStructureChange}
            getLabel={(value) => getUmbrellaLabel(value, translateLabel)}
          />
          <FilterOptionGroup
            id="filter-political"
            title={t("Political statement")}
            options={publicPositionOptions}
            selected={publicPositionStatus}
            onChange={onPublicPositionStatusChange}
            getLabel={(value) => getPublicPositionLabel(value, translateLabel)}
          />
          <FilterOptionGroup
            id="filter-religious"
            title={t("Religious affiliation")}
            options={religiousAffiliationOptions}
            selected={religiousAffiliationStatus}
            onChange={onReligiousAffiliationStatusChange}
            getLabel={(value) => getReligiousAffiliationLabel(value, translateLabel)}
          />
        </div>
        <div className={styles.filtersPopoverFooter}>
          <button type="button" className={styles.filterResetButton} onClick={clear}>
            {t("Clear filters")}
          </button>
          <button type="button" className={styles.filterDoneButton} onClick={closePopover}>
            {t("Done")}
          </button>
        </div>
      </div>
    </>
  ) : null;

  return (
    <div className={styles.filterChipWrap}>
      <button
        ref={triggerRef}
        type="button"
        className={`${styles.filterChip} ${activeCount > 0 ? styles.filterChipActive : ""}`}
        onClick={() => setOpen((value) => !value)}
      >
        {activeCount > 0
          ? t("More filters ({{count}})", { count: activeCount })
          : t("More filters")}
        {" ▾"}
      </button>
      {portalReady && popover ? createPortal(popover, document.body) : null}
    </div>
  );
}
