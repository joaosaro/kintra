import { useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";

/**
 * Positions a dropdown against an anchor (the trigger, or an ancestor such as
 * the search bar it sits in) with `position: fixed`, so page-level
 * `overflow: hidden` can't clip it. Opens below the anchor by default, flips
 * above when only that side has room, and otherwise pins to the bottom of the
 * viewport with a capped height.
 */
export function useAnchoredPopover({
  anchorSelector,
  gap = 8,
  margin = 12,
  open,
  popoverRef,
  triggerRef,
}: {
  anchorSelector?: string;
  gap?: number;
  margin?: number;
  open: boolean;
  popoverRef: RefObject<HTMLElement | null>;
  triggerRef: RefObject<HTMLElement | null>;
}) {
  const [position, setPosition] = useState<CSSProperties | null>(null);

  useLayoutEffect(() => {
    if (!open) {
      return;
    }

    function updatePosition() {
      const trigger = triggerRef.current;
      const popover = popoverRef.current;

      if (!trigger || !popover) {
        setPosition(null);

        return;
      }

      const anchor = (anchorSelector ? trigger.closest(anchorSelector) : null) ?? trigger;
      const anchorRect = anchor.getBoundingClientRect();
      const triggerRect = trigger.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const height = popover.scrollHeight;
      const width = popover.offsetWidth;
      const spaceBelow = viewportHeight - anchorRect.bottom - gap - margin;
      const spaceAbove = anchorRect.top - gap - margin;
      const left = Math.min(Math.max(margin, triggerRect.left), window.innerWidth - width - margin);

      if (height <= spaceBelow) {
        setPosition({ position: "fixed", top: anchorRect.bottom + gap, left });
      } else if (height <= spaceAbove) {
        // Anchor by the bottom edge so the popover stays against the search bar
        // when its content shrinks (e.g. while filtering a list).
        setPosition({
          position: "fixed",
          top: "auto",
          bottom: viewportHeight - anchorRect.top + gap,
          left,
        });
      } else {
        setPosition({
          position: "fixed",
          top: "auto",
          bottom: margin,
          left,
          maxHeight: viewportHeight - margin * 2,
        });
      }
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [anchorSelector, gap, margin, open, popoverRef, triggerRef]);

  return open ? position : null;
}
