import { useLayoutEffect, useState, type RefObject } from "react";

function outerWidth(element: HTMLElement) {
  const style = getComputedStyle(element);

  return (
    element.getBoundingClientRect().width +
    parseFloat(style.marginLeft) +
    parseFloat(style.marginRight)
  );
}

// Width the element would take unsqueezed: a shrinkable chip (e.g. a truncated
// location label) reports its clipped width, so add back what its content
// overflows by.
function naturalWidth(element: HTMLElement) {
  const overflow = Array.from(element.querySelectorAll<HTMLElement>("*")).reduce(
    (max, descendant) => Math.max(max, descendant.scrollWidth - descendant.clientWidth),
    0,
  );

  return outerWidth(element) + overflow;
}

function sameKeys(a: string[], b: string[]) {
  return a.length === b.length && a.every((key, index) => key === b[index]);
}

/**
 * Keeps a row of filter chips on a single line while `query` matches: chips
 * marked with `data-overflow-key` are hidden, last first, until the rest fit at
 * their natural width (once all are hidden, the row's own CSS has to squeeze).
 * Hidden chips must stay laid out (e.g. absolutely positioned, invisible) so
 * their widths can still be measured. Re-measures whenever the row or any chip
 * resizes, so a longer selected label can push a chip out too.
 */
export function useOverflowingFilters<K extends string>({
  containerRef,
  keys,
  query,
}: {
  containerRef: RefObject<HTMLElement | null>;
  /** Overflowable chips in priority order: the last one is hidden first. */
  keys: readonly K[];
  query: string;
}) {
  const [hidden, setHidden] = useState<K[]>([]);
  const keysSignature = keys.join(",");

  useLayoutEffect(() => {
    const container = containerRef.current;

    if (!container || typeof ResizeObserver === "undefined") {
      return;
    }

    const media = window.matchMedia(query);
    const priority = keysSignature.split(",") as K[];

    function update() {
      if (!container) {
        return;
      }

      if (!media.matches) {
        setHidden((current) => (current.length ? [] : current));

        return;
      }

      const children = Array.from(container.children) as HTMLElement[];
      const chipWidths = new Map<string, number>();
      const gap = parseFloat(getComputedStyle(container).columnGap) || 0;
      let used = 0;
      let count = 0;

      for (const child of children) {
        const key = child.dataset.overflowKey;

        if (key) {
          chipWidths.set(key, outerWidth(child));
        } else {
          used += naturalWidth(child);
          count += 1;
        }
      }

      const available = container.clientWidth;
      let next: K[] = [];

      for (const [index, key] of priority.entries()) {
        const width = chipWidths.get(key) ?? 0;
        const withGap = used + width + gap * count;

        if (withGap > available) {
          next = priority.slice(index);
          break;
        }

        used += width;
        count += 1;
      }

      setHidden((current) => (sameKeys(current, next) ? current : next));
    }

    const observer = new ResizeObserver(update);

    observer.observe(container);

    for (const child of Array.from(container.children)) {
      observer.observe(child);
    }

    update();
    media.addEventListener("change", update);

    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  }, [containerRef, keysSignature, query]);

  return hidden;
}
