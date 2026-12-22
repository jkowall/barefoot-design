import type { ButtonHTMLAttributes } from "react";
import { CautionIcon, PersonIcon } from "./icons.js";

/**
 * The first letter of a person's first name and of their last, as they typed it. Nothing for an empty
 * name. A letter here is what a reader sees as one, so an accent or a flag is never cut in half.
 */
export function initialsOf(name: string | undefined): string {
  const words = (name ?? "").trim().split(/\s+/u).filter((word) => word !== "");
  const ends = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return ends.map((word) => firstCharacter(word ?? "").toLocaleUpperCase()).join("");
}

function firstCharacter(word: string): string {
  // A browser without a segmenter takes the first code point.
  if (typeof Intl.Segmenter !== "function") return [...word][0] ?? "";
  for (const { segment } of new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(word)) return segment;
  return "";
}

export interface AvatarProps { readonly name?: string; readonly large?: boolean }
/** A person's initials on a round disc, or a figure while there is no name. Hidden from a screen reader: write the name beside it. */
export function Avatar({ name, large = false }: AvatarProps) {
  const initials = initialsOf(name);
  return <span aria-hidden="true" className="bf-avatar" data-large={large ? "" : undefined}>{initials === "" ? <PersonIcon /> : initials}</span>;
}

export type AvatarButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children" | "aria-label" | "name"> & {
  /** What the button does, for a screen reader. While `attention` is set, it must say what waits. */
  readonly label: string;
  /** The person's name, which gives the initials. */
  readonly name?: string;
  /** Something in the menu waits for the person: adds the caution triangle. */
  readonly attention?: boolean;
};
/** The round button that opens the person's menu. */
export function AvatarButton({ label, name, attention = false, type = "button", ...rest }: AvatarButtonProps) {
  return (
    <button aria-haspopup="dialog" aria-label={label} className="bf-avatar-button" type={type} {...rest}>
      <Avatar name={name} />
      {attention && <span aria-hidden="true" className="bf-avatar-button__mark"><CautionIcon /></span>}
    </button>
  );
}
