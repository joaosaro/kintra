import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";

import { usePortaledPopover } from "~/components/ui/popover/use-portaled-popover";

import { FilterChipTrigger } from "./filter-chip-trigger";
import * as chipStyles from "./filter-chip.css";
import { MoreFiltersPopover } from "./more-filters-popover";

import type {
  MoreFiltersActions,
  MoreFiltersOverflowTab,
  MoreFiltersValues,
} from "./more-filters.types";

type MoreFiltersChipProps = MoreFiltersValues &
  MoreFiltersActions & {
    inline?: boolean;
    /** Filters whose chips were pushed out of the search bar. */
    overflowTabs?: MoreFiltersOverflowTab[];
  };

export function MoreFiltersChip({
  organizationLegalForm,
  publicPositionStatus,
  religiousAffiliationStatus,
  onOrganizationLegalFormChange,
  onPublicPositionStatusChange,
  onReligiousAffiliationStatusChange,
  inline = false,
  overflowTabs = [],
}: MoreFiltersChipProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closePopover = useCallback(() => setOpen(false), []);
  const { frame: dialogFrame, portalReady } = usePortaledPopover({
    dialogRef,
    onClose: closePopover,
    open,
    // Inline (hero search bar): anchor below the search form instead of
    // overlaying the results sidebar, which doesn't contain the trigger.
    panelSelector: inline ? "form" : undefined,
    placement: inline ? "below" : undefined,
    triggerRef,
  });
  const values = {
    organizationLegalForm,
    publicPositionStatus,
    religiousAffiliationStatus,
  };
  const actions = {
    onOrganizationLegalFormChange,
    onPublicPositionStatusChange,
    onReligiousAffiliationStatusChange,
  };
  const activeCount = [
    organizationLegalForm !== "all",
    publicPositionStatus !== "all",
    religiousAffiliationStatus !== "all",
    ...overflowTabs.map((tab) => tab.active),
  ].filter(Boolean).length;

  function clear() {
    onOrganizationLegalFormChange("all");
    onPublicPositionStatusChange("all");
    onReligiousAffiliationStatusChange("all");
    overflowTabs.forEach((tab) => tab.clear());
  }

  return (
    <div className={chipStyles.filterChipWrap}>
      <FilterChipTrigger
        ref={triggerRef}
        active={activeCount > 0}
        inline={inline}
        onClick={() => setOpen((value) => !value)}
      >
        {activeCount > 0
          ? t("More filters ({{count}})", { count: activeCount })
          : t("More filters")}
        {" ▾"}
      </FilterChipTrigger>
      {portalReady && open
        ? createPortal(
            <MoreFiltersPopover
              actions={actions}
              dialogFrame={dialogFrame}
              dialogRef={dialogRef}
              onClear={clear}
              onClose={closePopover}
              overflowTabs={overflowTabs}
              values={values}
            />,
            document.body,
          )
        : null}
    </div>
  );
}
