import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";

import * as chipStyles from "./filter-chip.css";
import { FilterOptionGroup } from "./filter-option-group";
import * as styles from "./more-filters-chip.css";
import {
  getLegalFormLabel,
  getPublicPositionLabel,
  getReligiousAffiliationLabel,
  getUmbrellaLabel,
  legalFormOptions,
  publicPositionOptions,
  religiousAffiliationOptions,
  umbrellaOptions,
  type TranslateLabel,
} from "./more-filters-options";

import type { MoreFiltersActions, MoreFiltersValues } from "./more-filters.types";
import type { RefObject } from "react";

type MoreFiltersPopoverProps = {
  actions: MoreFiltersActions;
  dialogFrame: { left: number; maxHeight: number; top: number; width: number } | null;
  dialogRef: RefObject<HTMLDivElement | null>;
  onClear: () => void;
  onClose: () => void;
  values: MoreFiltersValues;
};

export function MoreFiltersPopover({
  actions,
  dialogFrame,
  dialogRef,
  onClear,
  onClose,
  values,
}: MoreFiltersPopoverProps) {
  const { t } = useTranslation();
  const translateLabel = t as TranslateLabel;
  const sections = useMemo(
    () => [
      { id: "filter-legal-form", label: t("Legal form") },
      { id: "filter-structure", label: t("Structure") },
      { id: "filter-political", label: t("Political statement") },
      { id: "filter-religious", label: t("Religious affiliation") },
    ],
    [t],
  );

  function scrollToSection(id: string) {
    const container = dialogRef.current?.querySelector<HTMLElement>(`#${id}`);

    container?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <button
        aria-label={t("Close")}
        className={chipStyles.popoverBackdrop}
        onClick={onClose}
        type="button"
      />
      <div
        className={`${chipStyles.popover} ${styles.filtersPopover} ${styles.portaledPopover}`}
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
          <Button type="button" size="sm" onClick={onClear}>
            {t("Clear filters")}
          </Button>
        </div>
        <div className={styles.filtersPopoverNav} aria-label={t("Filter sections")}>
          {sections.map((section) => (
            <Button
              key={section.id}
              type="button"
              size="sm"
              variant="quiet"
              onClick={() => scrollToSection(section.id)}
            >
              {section.label}
            </Button>
          ))}
        </div>
        <div className={styles.filtersPopoverBody}>
          <FilterOptionGroup
            id="filter-legal-form"
            title={t("Legal form")}
            options={legalFormOptions}
            selected={values.organizationLegalForm}
            onChange={actions.onOrganizationLegalFormChange}
            getLabel={(value) => getLegalFormLabel(value, translateLabel)}
          />
          <FilterOptionGroup
            id="filter-structure"
            title={t("Organization structure")}
            options={umbrellaOptions}
            selected={values.umbrellaStructure}
            onChange={actions.onUmbrellaStructureChange}
            getLabel={(value) => getUmbrellaLabel(value, translateLabel)}
          />
          <FilterOptionGroup
            id="filter-political"
            title={t("Political statement")}
            options={publicPositionOptions}
            selected={values.publicPositionStatus}
            onChange={actions.onPublicPositionStatusChange}
            getLabel={(value) => getPublicPositionLabel(value, translateLabel)}
          />
          <FilterOptionGroup
            id="filter-religious"
            title={t("Religious affiliation")}
            options={religiousAffiliationOptions}
            selected={values.religiousAffiliationStatus}
            onChange={actions.onReligiousAffiliationStatusChange}
            getLabel={(value) => getReligiousAffiliationLabel(value, translateLabel)}
          />
        </div>
        <div className={styles.filtersPopoverFooter}>
          <Button type="button" size="sm" onClick={onClear}>
            {t("Clear filters")}
          </Button>
          <Button type="button" size="sm" variant="primary" onClick={onClose}>
            {t("Done")}
          </Button>
        </div>
      </div>
    </>
  );
}
