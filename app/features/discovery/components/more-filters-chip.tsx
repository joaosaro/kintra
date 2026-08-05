import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { createPortal } from "react-dom";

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

function getLegalFormLabel(
  value: DiscoveryOrganizationLegalFormFilter,
  t: ReturnType<typeof useTranslation>["t"],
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
  t: ReturnType<typeof useTranslation>["t"],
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
  t: ReturnType<typeof useTranslation>["t"],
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
  t: ReturnType<typeof useTranslation>["t"],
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

function OptionGroup<T extends string>({
  id,
  title,
  options,
  selected,
  onChange,
  getLabel,
}: {
  id: string;
  title: string;
  options: readonly T[];
  selected: T;
  onChange: (value: T) => void;
  getLabel: (value: T) => string;
}) {
  return (
    <section className={styles.filterSection} id={id}>
      <h3>{title}</h3>
      <div className={styles.filterOptionGrid}>
        {options.map((value) => {
          const active = selected === value;

          return (
            <button
              key={value}
              type="button"
              className={`${styles.filterOptionButton} ${
                active ? styles.filterOptionButtonActive : ""
              }`}
              aria-pressed={active}
              onClick={() => onChange(value)}
            >
              {getLabel(value)}
            </button>
          );
        })}
      </div>
    </section>
  );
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
}: {
  organizationLegalForm: DiscoveryOrganizationLegalFormFilter;
  umbrellaStructure: UmbrellaStructureFilter;
  publicPositionStatus: DiscoveryPublicPositionFilter;
  religiousAffiliationStatus: DiscoveryReligiousAffiliationFilter;
  onOrganizationLegalFormChange: (value: DiscoveryOrganizationLegalFormFilter) => void;
  onUmbrellaStructureChange: (value: UmbrellaStructureFilter) => void;
  onPublicPositionStatusChange: (value: DiscoveryPublicPositionFilter) => void;
  onReligiousAffiliationStatusChange: (value: DiscoveryReligiousAffiliationFilter) => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [portalReady, setPortalReady] = useState(false);
  const [dialogFrame, setDialogFrame] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
  } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    function updateDialogFrame() {
      if (window.innerWidth <= 620) {
        setDialogFrame(null);
        return;
      }

      const panel = triggerRef.current?.closest("aside");
      const rect = panel?.getBoundingClientRect();

      if (!rect) {
        setDialogFrame(null);
        return;
      }

      const top = Math.max(20, rect.top + 12);
      const left = rect.left + 16;
      const width = Math.min(760, Math.max(360, rect.width - 32));
      const maxHeight = Math.max(320, window.innerHeight - top - 20);

      setDialogFrame({ top, left, width, maxHeight });
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    updateDialogFrame();
    window.addEventListener("resize", updateDialogFrame);
    window.addEventListener("scroll", updateDialogFrame, true);
    window.addEventListener("keydown", handleKeyDown);
    dialogRef.current?.focus();

    return () => {
      window.removeEventListener("resize", updateDialogFrame);
      window.removeEventListener("scroll", updateDialogFrame, true);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function scrollToSection(id: string) {
    const container = dialogRef.current?.querySelector<HTMLElement>(`#${id}`);

    container?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const popover = open ? (
    <>
      <button
        aria-label={t("Close")}
        className={styles.popoverBackdrop}
        onClick={() => setOpen(false)}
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
          <OptionGroup
            id="filter-legal-form"
            title={t("Legal form")}
            options={legalFormOptions}
            selected={organizationLegalForm}
            onChange={onOrganizationLegalFormChange}
            getLabel={(value) => getLegalFormLabel(value, t)}
          />
          <OptionGroup
            id="filter-structure"
            title={t("Organization structure")}
            options={umbrellaOptions}
            selected={umbrellaStructure}
            onChange={onUmbrellaStructureChange}
            getLabel={(value) => getUmbrellaLabel(value, t)}
          />
          <OptionGroup
            id="filter-political"
            title={t("Political statement")}
            options={publicPositionOptions}
            selected={publicPositionStatus}
            onChange={onPublicPositionStatusChange}
            getLabel={(value) => getPublicPositionLabel(value, t)}
          />
          <OptionGroup
            id="filter-religious"
            title={t("Religious affiliation")}
            options={religiousAffiliationOptions}
            selected={religiousAffiliationStatus}
            onChange={onReligiousAffiliationStatusChange}
            getLabel={(value) => getReligiousAffiliationLabel(value, t)}
          />
        </div>
        <div className={styles.filtersPopoverFooter}>
          <button type="button" className={styles.filterResetButton} onClick={clear}>
            {t("Clear filters")}
          </button>
          <button type="button" className={styles.filterDoneButton} onClick={() => setOpen(false)}>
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
