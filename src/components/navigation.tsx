import { type MouseEvent, type ReactNode, useEffect, useRef } from "react";
import { IconButton } from "./Button.js";
import { useDialogClosing } from "./dialog.js";
import { CautionIcon, ChevronRightIcon, CloseIcon, ExternalIcon } from "./icons.js";

export interface NavItem { readonly key: string; readonly label: string; readonly icon: ReactNode;
  /** Leave it out for a place without an address: the item is then a button, and `onNavigate` is told. */
  readonly href?: string;
  /** How many things wait there. Shown when above zero. */
  readonly count?: number;
  /** The count in words for a screen reader, for example "3 saved plans". */
  readonly countLabel?: string }
export interface NavBarProps { readonly items: readonly NavItem[]; readonly active: string; readonly inline?: boolean; /** Its name for a screen reader. */ readonly label?: string; readonly onNavigate?: (key: string) => void;
  /** "bottom" (the default) is a phone's. "top" is one row of words beside icons for a wide screen, in the app's own header: the app decides from which width. */
  readonly placement?: "bottom" | "top" }
/** Three to five places. Each app names its own. */
export function NavBar({ items, active, inline, label = "Primary", onNavigate, placement = "bottom" }: NavBarProps) {
  return (
    <nav aria-label={label} className={`bf-nav bf-nav--${placement}${inline ? " bf-nav--inline" : ""}`} data-count={items.length}>
      {items.map((item) => {
        const shared = { "aria-current": item.key === active ? "page" as const : undefined, className: "bf-nav__item", "data-active": item.key === active ? "" : undefined };
        const content = (
          <>
            {item.icon}<span className="bf-nav__label">{item.label}</span>
            {item.count !== undefined && item.count > 0 && <><span aria-hidden="true" className="bf-nav__count">{item.count}</span><span className="bf-sr-only">, {item.countLabel ?? item.count}</span></>}
          </>
        );
        if (item.href === undefined) return <button {...shared} key={item.key} onClick={() => onNavigate?.(item.key)} type="button">{content}</button>;
        return <a {...shared} href={item.href} key={item.key} onClick={onNavigate ? (event) => { event.preventDefault(); onNavigate(item.key); } : undefined}>{content}</a>;
      })}
    </nav>
  );
}

export interface MenuItem {
  readonly title: string;
  readonly icon: ReactNode;
  readonly value?: string;
  readonly attention?: boolean;
  /** The row leads out of the app. With href, it opens in a new tab and says so to a screen reader. */
  readonly external?: boolean;
  /** Makes the row a real link, which can be copied or opened in a new tab. Without it, the row is a button. */
  readonly href?: string;
  /** Runs on a press. On a link, call event.preventDefault() to navigate inside the app instead. */
  readonly onChoose?: (event: MouseEvent<HTMLElement>) => void;
}
export interface MenuProps {
  readonly label: string;
  readonly head?: ReactNode;
  /** Leave it out for a menu that holds only its children, such as the app switcher alone. */
  readonly items?: readonly MenuItem[];
  readonly children?: ReactNode;
  /** "inline" (the default) stands where it is put. "modal" opens over the page: a sheet on phones, a panel at the top right from 600 px.
   * On a page with a centered column, set --bf-page-max to the column's width, so that the panel stands at its edge. */
  readonly presentation?: "inline" | "modal";
  /** For "modal": whether it is open, and what closes it (Escape, the close button, or a press outside). */
  readonly open?: boolean;
  readonly onClose?: () => void;
}

function MenuRow({ item }: { readonly item: MenuItem }) {
  const content = (
    <>
      {item.icon}
      <span className="bf-menu__words">
        <span className="bf-menu__title">{item.title}</span>
        {item.value !== undefined && <span className="bf-menu__value" data-attention={item.attention ? "" : undefined}>{item.attention && <CautionIcon />}{item.value}</span>}
        {item.href !== undefined && item.external && <span className="bf-sr-only">(opens in a new tab)</span>}
      </span>
      {item.external ? <ExternalIcon className="bf-icon bf-menu__chevron" /> : <ChevronRightIcon className="bf-icon bf-menu__chevron" />}
    </>
  );
  if (item.href === undefined) return <button className="bf-menu__item" onClick={item.onChoose} type="button">{content}</button>;
  return <a className="bf-menu__item" href={item.href} onClick={item.onChoose} {...(item.external ? { rel: "noopener noreferrer", target: "_blank" } : {})}>{content}</a>;
}

/** The menu at the end of the navigation. Its header, items and footer are the app's own. */
export function Menu({ label, head, items = [], children, presentation = "inline", open = false, onClose }: MenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
  }, [open, presentation]);
  useDialogClosing(dialogRef, open);

  const content = (
    <>
      {(head || presentation === "modal") && (
        <header className="bf-menu__top">
          <div className="bf-menu__head">{head}</div>
          {presentation === "modal" && <IconButton icon={<CloseIcon />} label="Close" onClick={onClose} variant="quiet" />}
        </header>
      )}
      {items.length > 0 && (
        <ul className="bf-menu__list">
          {items.map((item) => <li key={item.title}><MenuRow item={item} /></li>)}
        </ul>
      )}
      {children && <div className="bf-menu__foot">{children}</div>}
    </>
  );
  if (presentation === "inline") return <section aria-label={label} className="bf-menu bf-menu--inline">{content}</section>;
  return (
    <dialog
      aria-label={label}
      className="bf-menu"
      onCancel={(event) => { if (event.target !== event.currentTarget) return; event.preventDefault(); onClose?.(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose?.(); }}
      onClose={(event) => { if (event.target === event.currentTarget && open && !event.currentTarget.open) onClose?.(); }}
      ref={dialogRef}
    >
      {open && content}
    </dialog>
  );
}

export interface FamilyApp { readonly name: string; readonly short: string; readonly does: string; readonly badge: string; readonly href?: string }
export interface AppSwitcherProps { readonly apps: readonly FamilyApp[] }
/** The three apps by their badges. Leave href out for the app that is open. */
export function AppSwitcher({ apps }: AppSwitcherProps) {
  return (
    <ul className="bf-apps">
      {apps.map((app) => (
        <li key={app.name}>
          {app.href === undefined
            ? <span aria-current="true" className="bf-apps__app"><img alt="" height="64" src={app.badge} width="64" /><span>{app.short}</span><span className="bf-apps__note">This app</span></span>
            : <a aria-label={`${app.name} (opens in a new tab)`} className="bf-apps__app" href={app.href} rel="noopener noreferrer" target="_blank"><img alt="" height="64" src={app.badge} width="64" /><span>{app.short}</span><span className="bf-apps__note">{app.does}</span></a>}
        </li>
      ))}
    </ul>
  );
}
