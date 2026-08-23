import { useEffect, type RefObject } from "react";

export function useDismissablePopover({
  onClose,
  open,
  refs,
}: {
  onClose: () => void;
  open: boolean;
  refs: Array<RefObject<HTMLElement | null>>;
}) {
  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;

      if (!(target instanceof Node)) {
        return;
      }

      const clickedInside = refs.some((ref) => ref.current?.contains(target));

      if (!clickedInside) {
        onClose();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
    };
  }, [onClose, open, refs]);
}
