import { useEffect, type RefObject } from "react";

/**
 * Keeps mouse-wheel and trackpad scrolling inside an open modal popover: the
 * page behind it stays put, and scrolling past the end of the popover's own
 * content doesn't chain to the page. A wheel listener rather than `overflow:
 * hidden` on the page, so the scrollbar doesn't disappear and shift the layout.
 * Pinch-zoom (ctrl + wheel) is left alone.
 */
export function usePageWheelLock({
  containerRef,
  open,
}: {
  containerRef: RefObject<HTMLElement | null>;
  open: boolean;
}) {
  useEffect(() => {
    if (!open) {
      return;
    }

    function handleWheel(event: WheelEvent) {
      if (event.ctrlKey) {
        return;
      }

      const container = containerRef.current;
      const target = event.target;

      if (
        container &&
        target instanceof Element &&
        container.contains(target) &&
        canScrollWithin(target, container, event)
      ) {
        return;
      }

      event.preventDefault();
    }

    document.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      document.removeEventListener("wheel", handleWheel);
    };
  }, [containerRef, open]);
}

/** Whether a scroller between the target and the container can take this wheel step. */
function canScrollWithin(target: Element, container: Element, event: WheelEvent) {
  const vertical = Math.abs(event.deltaY) >= Math.abs(event.deltaX);
  const delta = vertical ? event.deltaY : event.deltaX;

  for (let element: Element | null = target; element; element = element.parentElement) {
    if (canScroll(element, vertical, delta)) {
      return true;
    }

    if (element === container) {
      return false;
    }
  }

  return false;
}

function canScroll(element: Element, vertical: boolean, delta: number) {
  const style = getComputedStyle(element);
  const overflow = vertical ? style.overflowY : style.overflowX;

  if (overflow !== "auto" && overflow !== "scroll") {
    return false;
  }

  const position = vertical ? element.scrollTop : element.scrollLeft;
  const max = vertical
    ? element.scrollHeight - element.clientHeight
    : element.scrollWidth - element.clientWidth;

  // A pixel of slack for fractional scroll positions at the far end.
  return delta < 0 ? position > 0 : position < max - 1;
}
