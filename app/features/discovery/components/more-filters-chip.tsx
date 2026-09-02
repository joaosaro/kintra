import { useCallback, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import { usePortaledPopover } from "~/components/ui/popover/use-portaled-popover";

import * as chipStyles from "./filter-chip.css";
import { MoreFiltersPopover } from "./more-filters-popover";

import type { MoreFiltersActions, MoreFiltersValues } from "./more-filters.types";

type MoreFiltersChipProps = MoreFiltersValues & MoreFiltersActions;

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
  const values = {
    organizationLegalForm,
    publicPositionStatus,
    religiousAffiliationStatus,
    umbrellaStructure,
  };
  const actions = {
    onOrganizationLegalFormChange,
    onPublicPositionStatusChange,
    onReligiousAffiliationStatusChange,
    onUmbrellaStructureChange,
  };
  const activeCount = useMemo(
    () =>
      [
        organizationLegalForm !== "all",
        umbrellaStructure !== "all",
        publicPositionStatus !== "all",
        religiousAffiliationStatus !== "all",
      ].filter(Boolean).length,
    [organizationLegalForm, umbrellaStructure, publicPositionStatus, religiousAffiliationStatus],
  );

  function clear() {
    onOrganizationLegalFormChange("all");
    onUmbrellaStructureChange("all");
    onPublicPositionStatusChange("all");
    onReligiousAffiliationStatusChange("all");
  }

  return (
    <div className={chipStyles.filterChipWrap}>
      <Button
        ref={triggerRef}
        type="button"
        size="sm"
        variant={activeCount > 0 ? "primary" : "secondary"}
        onClick={() => setOpen((value) => !value)}
      >
        {activeCount > 0
          ? t("More filters ({{count}})", { count: activeCount })
          : t("More filters")}
        {" ▾"}
      </Button>
      {portalReady && open
        ? createPortal(
            <MoreFiltersPopover
              actions={actions}
              dialogFrame={dialogFrame}
              dialogRef={dialogRef}
              onClear={clear}
              onClose={closePopover}
              values={values}
            />,
            document.body,
          )
        : null}
    </div>
  );
}
