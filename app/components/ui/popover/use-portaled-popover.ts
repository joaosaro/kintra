import { useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";

import { useHydrated } from "~/lib/utils/use-hydrated";

import { useDismissablePopover } from "./use-dismissable-popover";
import { usePageWheelLock } from "./use-page-wheel-lock";

type PopoverFrame = Pick<
  CSSProperties,
  "bottom" | "left" | "maxHeight" | "right" | "top" | "width"
>;

export function usePortaledPopover({
  dialogRef,
  maxWidth = 760,
  minHeight = 320,
  minWidth = 360,
  mobileBreakpoint = 620,
  onClose,
  open,
  panelSelector = "aside",
  placement = "inside",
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
  /**
   * "inside" overlays the anchoring panel (results sidebar); "below" drops the
   * popover under it, matching its left edge (e.g. a hero search bar), flipping
   * above it or pinning to the viewport bottom when there isn't room. "below"
   * applies at every width; "inside" becomes the CSS bottom sheet on mobile.
   */
  placement?: "inside" | "below";
  triggerRef: RefObject<HTMLElement | null>;
}) {
  const portalReady = useHydrated();
  const [frame, setFrame] = useState<PopoverFrame | null>(null);
  useDismissablePopover({
    onClose,
    open,
    refs: [dialogRef, triggerRef],
  });
  // The popover is modal: scrolling over it or its backdrop must not scroll the
  // page, where it would e.g. collapse the landing hero underneath.
  usePageWheelLock({ containerRef: dialogRef, open });

  useLayoutEffect(() => {
    if (!open) {
      return;
    }

    function updateFrame() {
      const isBelow = placement === "below";

      if (!isBelow && window.innerWidth <= mobileBreakpoint) {
        setFrame(null);

        return;
      }

      const panel = triggerRef.current?.closest(panelSelector);
      const rect = panel?.getBoundingClientRect();

      if (!rect) {
        setFrame(null);

        return;
      }

      const width = Math.min(
        maxWidth,
        Math.max(minWidth, isBelow ? rect.width : rect.width - 32),
        window.innerWidth - 32,
      );

      if (isBelow) {
        const gap = 8;
        const margin = 12;
        const viewportHeight = window.innerHeight;
        // Height as the popover's own CSS caps it; only the pinned case below
        // adds an inline cap, so this stays stable across updates.
        const height = dialogRef.current?.offsetHeight ?? 0;
        const left = Math.min(Math.max(16, rect.left), window.innerWidth - width - 16);
        // Reset the mobile bottom-sheet edges from the popover's CSS.
        const base = { left, right: "auto", width };

        if (height <= viewportHeight - rect.bottom - gap - margin) {
          setFrame({ ...base, top: rect.bottom + gap, bottom: "auto" });
        } else if (height <= rect.top - gap - margin) {
          setFrame({ ...base, top: "auto", bottom: viewportHeight - rect.top + gap });
        } else {
          setFrame({
            ...base,
            top: "auto",
            bottom: margin,
            maxHeight: viewportHeight - margin * 2,
          });
        }

        return;
      }

      const top = Math.max(20, rect.top + 12);
      const maxHeight = Math.max(minHeight, window.innerHeight - top - 20);

      setFrame({ top, left: rect.left + 16, width, maxHeight });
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
    // The frame above lands on the next render, so the dialog may still sit at
    // its unpositioned spot below the fold; focusing must not scroll to it.
    dialogRef.current?.focus({ preventScroll: true });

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
    placement,
    triggerRef,
  ]);

  return { frame, portalReady };
}
