import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { Button } from "~/components/ui/button";

import * as styles from "./discovery-shell.css";

import type { PointerEvent, ReactNode } from "react";

/** Drag distance (px) past which releasing the sheet handle closes it. */
const DRAG_CLOSE_THRESHOLD = 80;

type MobileMapSheetProps = {
  children: ReactNode;
  isMobileViewport: boolean;
  onClose: () => void;
  onOpen: () => void;
  open: boolean;
};

/**
 * Mobile: the list stays the page, and the map slides up over it as a bottom
 * sheet from a floating button. Desktop: the wrapper is `display: contents`,
 * so the map keeps its grid column and the sheet chrome is hidden.
 */
export function MobileMapSheet({
  children,
  isMobileViewport,
  onClose,
  onOpen,
  open,
}: MobileMapSheetProps) {
  const { t } = useTranslation();
  const dragStartRef = useRef<number | null>(null);
  const [dragOffset, setDragOffset] = useState(0);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, open]);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button")) {
      return;
    }

    dragStartRef.current = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (dragStartRef.current === null) {
      return;
    }

    setDragOffset(Math.max(0, event.clientY - dragStartRef.current));
  }

  function handlePointerEnd() {
    if (dragStartRef.current === null) {
      return;
    }

    dragStartRef.current = null;
    if (dragOffset > DRAG_CLOSE_THRESHOLD) {
      onClose();
    }
    setDragOffset(0);
  }

  const hiddenOnMobile = isMobileViewport && !open;

  return (
    <>
      <div className={styles.mapFab} hidden={open}>
        <Button
          leadingIcon={<Icon name="map-pin" />}
          type="button"
          variant="primary"
          onClick={onOpen}
        >
          {t("Map")}
        </Button>
      </div>
      <div
        className={open ? `${styles.mapBackdrop} ${styles.mapBackdropOpen}` : styles.mapBackdrop}
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        className={open ? `${styles.mapSheet} ${styles.mapSheetOpen}` : styles.mapSheet}
        inert={hiddenOnMobile}
        style={
          dragOffset > 0
            ? { transform: `translateY(${dragOffset}px)`, transition: "none" }
            : undefined
        }
      >
        <div
          className={styles.mapSheetHeader}
          onPointerCancel={handlePointerEnd}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
        >
          <span className={styles.mapSheetGrabber} aria-hidden="true" />
          <button
            className={styles.mapSheetClose}
            type="button"
            aria-label={t("Close map")}
            title={t("Close map")}
            onClick={onClose}
          >
            <Icon name="x" />
          </button>
        </div>
        <div className={styles.mapSheetBody}>{children}</div>
      </div>
    </>
  );
}
