export const zIndex = {
  mapOverlay: 400,
  mapPopup: 500,
  popoverBackdrop: 690,
  popover: 700,
  formDropdown: 700,
  fab: 600,
  stickyBar: 600,
  header: 1000,
  // Sits on the hero/list seam, so it must clear the header when the hero is collapsed.
  expandHandle: 1010,
  mapSheet: 1100,
  drawer: 1200,
  onboarding: 1400,
} as const;
