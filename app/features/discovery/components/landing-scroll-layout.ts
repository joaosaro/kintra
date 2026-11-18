/**
 * Geometry and conditions of the scroll-linked landing (desktop, browsers with
 * scroll-driven animations), shared by its styles in discovery-shell.css.ts and
 * the code that scrolls the page. Sticky offsets need real heights, so the
 * hero's vertical rhythm is pinned here. Keep these in sync with
 * site-header.css.ts and discovery-hero.css.ts.
 */
export const scrollLinkedSupportsQuery = "(animation-timeline: scroll())";

export const scrollLinkedMediaQuery = "screen and (min-width: 901px)";

export const headerHeight = 82;

const heroPaddingTop = 40;

export const heroTitleHeight = 50;

const heroTitleGap = 24;
const heroSearchBarHeight = 54;

export const heroPaddingBottom = 18;

const heroBorder = 1;
// Space left above the search bar once the hero is stuck under the header.
const heroStuckGap = 14;

const heroHeight =
  heroPaddingTop +
  heroTitleHeight +
  heroTitleGap +
  heroSearchBarHeight +
  heroPaddingBottom +
  heroBorder;

// How far the page scrolls before the hero sticks; the map grows by as much.
export const heroCollapseDistance = heroPaddingTop + heroTitleHeight + heroTitleGap - heroStuckGap;

export const stuckChromeHeight = headerHeight + heroHeight - heroCollapseDistance;

export const restingChromeHeight = headerHeight + heroHeight;

/** Whether the landing currently scrolls as a document (see discovery-shell.css.ts). */
export function isScrollLinkedLayout() {
  return (
    typeof window !== "undefined" &&
    CSS.supports(scrollLinkedSupportsQuery) &&
    window.matchMedia(scrollLinkedMediaQuery).matches
  );
}
