import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useIsMobileViewport } from "./use-hydrated";

function Harness() {
  const isMobile = useIsMobileViewport();
  return <span>{isMobile ? "mobile" : "desktop"}</span>;
}

describe("useIsMobileViewport", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("supports legacy MediaQueryList listeners used by older iOS Safari", () => {
    const addListener = vi.fn();
    const removeListener = vi.fn();

    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        addListener,
        matches: true,
        media: "(max-width: 900px)",
        removeListener,
      })),
    );

    const { unmount } = render(<Harness />);

    expect(screen.getByText("mobile")).toBeInTheDocument();
    expect(addListener).toHaveBeenCalledOnce();

    unmount();
    expect(removeListener).toHaveBeenCalledOnce();
  });
});
