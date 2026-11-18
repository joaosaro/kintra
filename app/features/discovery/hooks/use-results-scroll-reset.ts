import { useEffect, useRef } from "react";

import { heroCollapseDistance, isScrollLinkedLayout } from "../components/landing-scroll-layout";

/**
 * On the scroll-linked landing the whole page scrolls, so its height follows
 * the list. When a filter shortens the list, the browser clamps a deep scroll
 * to the new end of the page (bringing up the band and footer below the map),
 * and scroll anchoring nudges shallower ones to keep a card in place. Instead,
 * a filter change sends the page back to where the hero has just stuck, so the
 * new results start from the top with the search bar and map unchanged.
 *
 * Runs on the filters' own change, before the deferred list re-renders, so
 * the page is already at the top of the list when it shrinks.
 */
export function useResultsScrollReset(filtersKey: string, enabled: boolean) {
  const previousFiltersKey = useRef(filtersKey);

  useEffect(() => {
    if (previousFiltersKey.current === filtersKey) {
      return;
    }

    previousFiltersKey.current = filtersKey;

    if (!enabled || !isScrollLinkedLayout() || window.scrollY <= heroCollapseDistance) {
      return;
    }

    window.scrollTo({ top: heroCollapseDistance, behavior: "instant" });
  }, [enabled, filtersKey]);
}
