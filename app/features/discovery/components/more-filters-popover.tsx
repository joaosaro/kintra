import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import { Tabs } from "~/components/ui/tabs";

import * as chipStyles from "./filter-chip.css";
import { FilterOptionGroup } from "./filter-option-group";
import * as styles from "./more-filters-chip.css";
import {
  getLegalFormLabel,
  getPublicPositionLabel,
  getReligiousAffiliationLabel,
  legalFormOptions,
  publicPositionOptions,
  religiousAffiliationOptions,
  type TranslateLabel,
} from "./more-filters-options";

import type {
  MoreFiltersActions,
  MoreFiltersOverflowTab,
  MoreFiltersValues,
} from "./more-filters.types";
import type { CSSProperties, RefObject } from "react";

type MoreFiltersPopoverProps = {
  actions: MoreFiltersActions;
  dialogFrame: CSSProperties | null;
  dialogRef: RefObject<HTMLDivElement | null>;
  onClear: () => void;
  onClose: () => void;
  overflowTabs: MoreFiltersOverflowTab[];
  values: MoreFiltersValues;
};

export function MoreFiltersPopover({
  actions,
  dialogFrame,
  dialogRef,
  onClear,
  onClose,
  overflowTabs,
  values,
}: MoreFiltersPopoverProps) {
  const { t } = useTranslation();
  const translateLabel = t as TranslateLabel;
  const tabs = [
    ...overflowTabs.map(({ active, content, id, label }) => ({
      id,
      label,
      indicator: active,
      content,
    })),
    {
      id: "legal-form",
      label: t("Legal form"),
      indicator: values.organizationLegalForm !== "all",
      content: (
        <FilterOptionGroup
          label={t("Legal form")}
          options={legalFormOptions}
          selected={values.organizationLegalForm}
          onChange={actions.onOrganizationLegalFormChange}
          getLabel={(value) => getLegalFormLabel(value, translateLabel)}
        />
      ),
    },
    {
      id: "political",
      label: t("Political statement"),
      indicator: values.publicPositionStatus !== "all",
      content: (
        <FilterOptionGroup
          label={t("Political statement")}
          options={publicPositionOptions}
          selected={values.publicPositionStatus}
          onChange={actions.onPublicPositionStatusChange}
          getLabel={(value) => getPublicPositionLabel(value, translateLabel)}
        />
      ),
    },
    {
      id: "religious",
      label: t("Religious affiliation"),
      indicator: values.religiousAffiliationStatus !== "all",
      content: (
        <FilterOptionGroup
          label={t("Religious affiliation")}
          options={religiousAffiliationOptions}
          selected={values.religiousAffiliationStatus}
          onChange={actions.onReligiousAffiliationStatusChange}
          getLabel={(value) => getReligiousAffiliationLabel(value, translateLabel)}
        />
      ),
    },
  ];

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
        style={dialogFrame ?? undefined}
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
        <Tabs
          className={styles.filtersPopoverTabs}
          label={t("Filter sections")}
          panelClassName={styles.filtersPopoverBody}
          size="small"
          tabs={tabs}
          variant="underline"
        />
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
