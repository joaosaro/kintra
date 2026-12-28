/**
 * Shared stacking scale. Reach for a named layer instead of a raw number so
 * overlapping UI keeps one consistent order. Layers are listed bottom to top;
 * leave gaps so a new layer can slot in without renumbering.
 */
export const zIndex = {
  // In-flow content
  raised: 1,

  // Page chrome that sits over content but under every popup
  mapOverlay: 400,
  mapPopup: 500,
  fab: 600,
  stickyBar: 600,
  // Idle "Expand list" tab on the hero/list seam. Must stay below popovers and
  // form dropdowns so open menus cover it.
  expandHandle: 650,
  // One-time tips, anchored to a header control or floating at the page edge.
  // Below popovers so open menus still cover them.
  nudge: 660,
  // Bottom notices that wait for an answer.
  notice: 670,

  // Popups anchored to a control
  popoverBackdrop: 690,
  popover: 700,
  formDropdown: 700,

  // Global chrome
  header: 1000,
  // The same tab once the hero is collapsed: it then sits against the header
  // and must clear it.
  expandHandleCollapsed: 1010,

  // Modal surfaces
  mapSheet: 1100,
  drawer: 1200,
  onboarding: 1400,

  // Page-load progress bar along the top edge; sits over everything.
  navigationProgress: 1500,
} as const;
