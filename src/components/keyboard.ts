import { type RefObject, useEffect } from "react";

/**
 * Keeps an open dialog above the on-screen keyboard. An iPhone doesn't resize the page for its
 * keyboard: it slides everything up, the dialog included, so the top of a sheet goes under the clock.
 * This gives the covered height to the styles as `--bf-keyboard`, and puts the page back where it was.
 */
export function useKeyboardRoom(dialogRef: RefObject<HTMLDialogElement | null>, open: boolean): void {
  useEffect(() => {
    const dialog = dialogRef.current;
    const viewport = window.visualViewport;
    if (!open || !dialog || !viewport) return;
    let covered = 0;
    let pageTop = window.scrollY;

    // This comes before the browser slides the page, so it is where the page really was.
    const onFocus = () => { if (covered === 0) pageTop = window.scrollY; };
    const onResize = () => {
      // Pinch zoom makes the visible part smaller too, and is no keyboard. The page's height is a whole
      // number and the visible part's isn't. Android resizes the page itself, so nothing is covered there.
      const now = viewport.scale === 1 ? Math.max(0, Math.floor(window.innerHeight - viewport.height)) : 0;
      if (now === covered) return;
      covered = now;
      dialog.style.setProperty("--bf-keyboard", `${String(covered)}px`);
      window.scrollTo(0, pageTop);
      if (covered > 0 && dialog.contains(document.activeElement)) document.activeElement?.scrollIntoView({ block: "nearest" });
    };

    document.addEventListener("focusin", onFocus);
    viewport.addEventListener("resize", onResize);
    // The keyboard can be up already, from a field in the dialog this one opened over.
    onResize();
    return () => {
      document.removeEventListener("focusin", onFocus);
      viewport.removeEventListener("resize", onResize);
      dialog.style.removeProperty("--bf-keyboard");
    };
  }, [dialogRef, open]);
}
