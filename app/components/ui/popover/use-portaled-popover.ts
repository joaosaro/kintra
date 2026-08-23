import { useEffect, useState, type RefObject } from "react";

import { useHydrated } from "~/lib/utils/use-hydrated";

import { useDismissablePopover } from "./use-dismissable-popover";

type PopoverFrame = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
};

export function usePortaledPopover({
  dialogRef,
  maxWidth = 760,
  minHeight = 320,
  minWidth = 360,
  mobileBreakpoint = 620,
  onClose,
  open,
  panelSelector = "aside",
  triggerRef,
}: {
  dialogRef: RefObject<HTMLElement | null>;
  maxWidth?: number;
  minHeight?: number;
  minWidth?: number;
  mobileBreakpoint?: number;
  onClose: () => void;
  open: boolean;
  panelSelector?: string;
  triggerRef: RefObject<HTMLElement | null>;
}) {
  const portalReady = useHydrated();
  const [frame, setFrame] = useState<PopoverFrame | null>(null);
  useDismissablePopover({
    onClose,
    open,
    refs: [dialogRef, triggerRef],
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    function updateFrame() {
      if (window.innerWidth <= mobileBreakpoint) {
        setFrame(null);

        return;
      }

      const panel = triggerRef.current?.closest(panelSelector);
      const rect = panel?.getBoundingClientRect();

      if (!rect) {
        setFrame(null);

        return;
      }

      const top = Math.max(20, rect.top + 12);
      const left = rect.left + 16;
      const width = Math.min(maxWidth, Math.max(minWidth, rect.width - 32));
      const maxHeight = Math.max(minHeight, window.innerHeight - top - 20);

      setFrame({ top, left, width, maxHeight });
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    updateFrame();
    window.addEventListener("resize", updateFrame);
    window.addEventListener("scroll", updateFrame, true);
    window.addEventListener("keydown", handleKeyDown);
    dialogRef.current?.focus();

    return () => {
      window.removeEventListener("resize", updateFrame);
      window.removeEventListener("scroll", updateFrame, true);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    dialogRef,
    maxWidth,
    minHeight,
    minWidth,
    mobileBreakpoint,
    onClose,
    open,
    panelSelector,
    triggerRef,
  ]);

  return { frame, portalReady };
}
