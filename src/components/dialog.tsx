import { type ReactNode, type RefObject, useCallback, useEffect, useId, useLayoutEffect, useRef } from "react";
import { Button, IconButton } from "./Button.js";
import { CloseIcon } from "./icons.js";
import { useKeyboardRoom } from "./keyboard.js";

/**
 * Closes a native dialog in the layout phase, ahead of any dialog that opens in the same update, and
 * also when it is removed while open. The browser returns focus to what opened a dialog only when it
 * is closed, never when it is just taken off the page.
 */
export function useDialogClosing(dialogRef: RefObject<HTMLDialogElement | null>, open: boolean): void {
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    return () => { if (dialog.open) dialog.close(); };
  }, [dialogRef, open]);
}

/**
 * The frame every dialog shares: a native dialog element (a sheet on phones, centered on wide
 * screens), so focus is held inside and Escape cancels; or an inline panel for the gallery.
 * `focusSelector` names the element that takes focus when it opens. If that would be out of view, the
 * title takes focus instead, so that a long notice opens at its start. `titleId` names the dialog
 * after its title, so a screen reader announces the dialog by name when it opens. With `mustAnswer`,
 * only the dialog's own buttons close it, for example a safety notice: leave `onCancel` out.
 */
export function DialogFrame({ open, onCancel, presentation, focusSelector, titleId, mustAnswer = false, children }: {
  readonly open: boolean;
  readonly titleId: string;
  readonly onCancel?: () => void;
  readonly mustAnswer?: boolean;
  readonly presentation: "modal" | "inline";
  readonly focusSelector: string;
  readonly children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const show = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    // The browser has moved focus, and may have scrolled to it.
    dialog.scrollTop = 0;
    const wanted = dialog.querySelector<HTMLElement>(focusSelector);
    if (!wanted) return;
    const title = dialog.querySelector<HTMLElement>(`#${CSS.escape(titleId)}`);
    if (title && wanted.getBoundingClientRect().bottom > dialog.getBoundingClientRect().bottom) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    } else {
      wanted.focus({ preventScroll: true });
    }
  }, [focusSelector, titleId]);

  useEffect(() => {
    if (open && presentation === "modal") show();
  }, [open, presentation, show]);
  useDialogClosing(dialogRef, open);
  useKeyboardRoom(dialogRef, open && presentation === "modal");

  if (presentation === "inline") {
    return <div className="bf-dialog bf-dialog--inline">{children}</div>;
  }
  return (
    <dialog
      aria-labelledby={open ? titleId : undefined}
      className="bf-dialog"
      closedby={mustAnswer ? "none" : undefined}
      onCancel={(event) => {
        // React passes on the cancel of a dialog inside this one, which is not this one's to answer.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        if (!mustAnswer) onCancel?.();
      }}
      onClose={(event) => {
        // The browser closed it without asking, for example Chrome on a repeated Android back gesture.
        // It is the app that decides, so the dialog comes back, and the app is asked.
        if (event.target !== event.currentTarget || !open || event.currentTarget.open) return;
        show();
        if (!mustAnswer) onCancel?.();
      }}
      onKeyDown={(event) => {
        // Chrome closes a dialog on a repeated Escape without asking, and stacked ones together. So the
        // key is answered here, by the dialog it was pressed in, before the browser acts on it.
        if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing) return;
        if ((event.target as Element).closest("dialog") !== event.currentTarget) return;
        event.preventDefault();
        if (!mustAnswer) onCancel?.();
      }}
      ref={dialogRef}
    >
      {open && children}
    </dialog>
  );
}

export interface ConfirmDialogProps {
  readonly open: boolean;
  /** For example "Delete this run?" or "Abandon this run?". */
  readonly title: string;
  /** What happens, and what is kept. */
  readonly body: ReactNode;
  /** Names what confirming does or records, for example "Delete the run" or "Record the acknowledgement". */
  readonly confirmLabel: string;
  readonly cancelLabel?: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
  readonly presentation?: "modal" | "inline";
  /**
   * "forward" (the default): confirming moves the run forward, for example recording an
   * acknowledgement to start, so the confirm button is the primary one. "irreversible": deleting a
   * record or abandoning a run. Neither moves a run forward and neither can be taken back, so the
   * dialog has no accent button: the confirm button is the neutral outline, an accent one would be
   * tapped by habit. Either way the dialog opens on Cancel.
   */
  readonly confirmTone?: "forward" | "irreversible";
  /** An icon for the confirm button, for example the delete icon. */
  readonly confirmIcon?: ReactNode;
  /** The close button's name for a screen reader, apart from the cancel button's. */
  readonly closeLabel?: string;
  /** Only the two buttons close it: Escape does nothing, and there is no close button. */
  readonly mustAnswer?: boolean;
}

/**
 * A confirmation with no reason field, in the reason dialog's frame: deleting a run, abandoning a
 * run, or recording an acknowledgement. It opens on Cancel, so a stray tap or Enter does nothing
 * irreversible. The confirm action names what it does; no button is red, and an irreversible
 * confirmation has no accent button.
 */
export function ConfirmDialog({ open, title, body, confirmLabel, cancelLabel = "Cancel", onConfirm, onCancel, presentation = "modal", confirmTone = "forward", confirmIcon, closeLabel = "Close", mustAnswer = false }: ConfirmDialogProps) {
  const id = useId();
  return (
    <DialogFrame focusSelector="[data-dialog-cancel]" mustAnswer={mustAnswer} onCancel={onCancel} open={open} presentation={presentation} titleId={`${id}-title`}>
      <div aria-describedby={`${id}-body`} aria-labelledby={`${id}-title`} className="bf-dialog__panel" role="group">
        <header className="bf-dialog__header">
          <h2 className="bf-dialog__title" id={`${id}-title`}>{title}</h2>
          {!mustAnswer && <IconButton icon={<CloseIcon />} label={closeLabel} onClick={onCancel} variant="quiet" />}
        </header>
        <div className="bf-dialog__description" id={`${id}-body`}>{body}</div>
        <footer className="bf-dialog__actions">
          <Button data-dialog-cancel="" onClick={onCancel} variant="secondary">{cancelLabel}</Button>
          <Button icon={confirmIcon} onClick={onConfirm} variant={confirmTone === "forward" ? "primary" : confirmIcon === undefined ? "secondary" : "destructive"}>{confirmLabel}</Button>
        </footer>
      </div>
    </DialogFrame>
  );
}
