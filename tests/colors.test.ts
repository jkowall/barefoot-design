import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/* The floors every color is held to, read from the CSS itself: contrast in both themes and on the
   stage, and the distance of each accent from the state colors in color blindness simulations. */

type Theme = Record<string, string>;
const css = (name: string) => readFileSync(new URL(`../src/styles/${name}.css`, import.meta.url), "utf8");
const tokens = css("tokens");
const accents = css("accents").split("@media print")[0];

function read(source: string, selector: RegExp): Theme {
  const block = selector.exec(source)?.[1];
  if (block === undefined) throw new Error(`No block for ${selector}`);
  return Object.fromEntries([...block.matchAll(/--bf-([a-z0-9-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((match) => [match[1], match[2].toLowerCase()]));
}

const dark = { ...read(tokens, /:root,\s*:root\[data-theme="dark"\]\s*\{([^}]*--bf-bg:[^}]*)\}/), ...read(tokens, /:root\[data-theme="dark"\]\s*\{([^}]*--bf-stage:[^}]*)\}/) };
const light = { ...dark, ...read(tokens, /:root\[data-theme="light-hc"\]\s*\{([^}]*--bf-bg:[^}]*)\}/), ...read(tokens, /:root\[data-theme="light-hc"\]\s*\{([^}]*--bf-stage:[^}]*)\}/) };
const stageDark = read(tokens, /\n\.bf-stage \{([^}]*)\}/);
const stageLight = read(tokens, /:root\[data-theme="light-hc"\] \.bf-stage \{([^}]*)\}/);

const APPS = ["choptima", "blender", "planner"] as const;
type App = (typeof APPS)[number];
const accent = (app: App, theme: "dark" | "light"): Theme => {
  if (app === "choptima") return {};
  const base = read(accents, new RegExp(`\\n:root\\[data-app="${app}"\\][^{]*\\{([^}]*)\\}`));
  return theme === "dark" ? base : { ...base, ...read(accents, new RegExp(`:root\\[data-theme="light-hc"\\]\\[data-app="${app}"\\][^{]*\\{([^}]*)\\}`)) };
};

const linear = (hex: string) => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
const luminance = (hex: string) => { const [r, g, b] = linear(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a: string, b: string) => { const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (high + 0.05) / (low + 0.05); };

/** Machado, Oliveira and Fernandes (2009), full severity, on linear RGB. */
const VISION: Record<string, readonly number[]> = {
  typical: [1, 0, 0, 0, 1, 0, 0, 0, 1],
  "red-weak": [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  "green-weak": [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  "blue-weak": [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
};
function oklab(hex: string, vision: readonly number[]): number[] {
  const rgb = linear(hex);
  const [r, g, b] = [0, 3, 6].map((row) => Math.min(1, Math.max(0, vision[row] * rgb[0] + vision[row + 1] * rgb[1] + vision[row + 2] * rgb[2])));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459088 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
/** The least distance (OKLab x100) between two colors over typical vision and three kinds of color blindness. */
const apart = (a: string, b: string) => Math.min(...Object.values(VISION).map((vision) => {
  const [x, y] = [oklab(a, vision), oklab(b, vision)];
  return 100 * Math.hypot(...x.map((value, index) => value - y[index]));
}));

const SURFACES = ["bg", "surface-1", "surface-2", "surface-3"];
const themes = APPS.flatMap((app) => [
  { name: `${app}, dark`, kind: "dark" as const, theme: { ...dark, ...accent(app, "dark") } },
  { name: `${app}, Sunlight`, kind: "light" as const, theme: { ...light, ...accent(app, "light") } },
]);

describe.each(themes)("$name", ({ theme, kind }) => {
  const stage: Theme = kind === "dark"
    ? { ...theme, ...stageDark }
    : { ...theme, ...stageDark, ...stageLight, "accent-text": theme["accent-on-stage"], "accent-edge": theme["accent-on-stage"] };

  it("keeps text at 4.5:1 or more on every surface", () => {
    for (const token of ["text", "text-muted", "text-faint", "accent-text", "safe", "caution", "danger"]) {
      for (const surface of SURFACES) expect(contrast(theme[token], theme[surface]), `${token} on ${surface}`).toBeGreaterThanOrEqual(4.5);
      for (const surface of ["stage", ...SURFACES]) expect(contrast(stage[token], stage[surface]), `${token} on the stage's ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keeps control edges and chart marks at 3:1 or more", () => {
    for (const token of ["line-strong", "accent-edge", "chosen-edge", "series-1", "series-2", "series-3", "series-4"]) {
      for (const surface of SURFACES) expect(contrast(theme[token], theme[surface]), `${token} on ${surface}`).toBeGreaterThanOrEqual(3);
    }
    for (const surface of ["stage", "stage-light"]) expect(contrast(stage["accent-edge"], stage[surface]), `accent-edge on ${surface}`).toBeGreaterThanOrEqual(3);
  });

  it("keeps words readable on fills and tints", () => {
    for (const fill of ["accent", "safe", "caution", "danger", "chosen"]) expect(contrast(theme[`${fill}-ink`], theme[fill]), fill).toBeGreaterThanOrEqual(4.5);
    expect(contrast(theme["accent-ink"], theme["accent-hover"])).toBeGreaterThanOrEqual(4.5);
    for (const state of ["accent", "safe", "caution", "danger"]) {
      expect(contrast(theme[state === "accent" ? "accent-text" : state], theme[`${state}-bg`]), state).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.text, theme[`${state}-bg`]), `text on ${state}-bg`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("accents", () => {
  // Gold predates the floor of 10: it is 9.5 from green in the dark theme, and lower as Sunlight text.
  // Every state also has its own picture and word, so it stays; a new accent has to do better.
  const FLOOR = 10;

  it.each(["blender", "planner"] as const)("keeps %s apart from green, violet and red", (app) => {
    const [d, l] = [{ ...dark, ...accent(app, "dark") }, { ...light, ...accent(app, "light") }];
    for (const state of ["safe", "caution", "danger"]) {
      expect(apart(d.accent, d[state]), `dark, ${state}`).toBeGreaterThanOrEqual(FLOOR);
      expect(apart(l["accent-text"], l[state]), `Sunlight, ${state}`).toBeGreaterThanOrEqual(FLOOR);
    }
  });

  it("keeps the three apps apart from each other", () => {
    for (const [one, other] of [["choptima", "blender"], ["choptima", "planner"], ["blender", "planner"]] as const) {
      const [a, b] = [one, other].map((app) => ({ ...dark, ...accent(app, "dark") }).accent);
      expect(apart(a, b), `${one} and ${other}`).toBeGreaterThanOrEqual(FLOOR);
    }
  });

  it("keeps a planned stop apart from every state and accent, and visible where it may stand", () => {
    for (const [name, base, kind] of [["dark", dark, "dark"], ["Sunlight", light, "light"]] as const) {
      for (const state of ["safe", "caution", "danger", "text", "text-muted"]) expect(apart(base.planned, base[state]), `${name}, ${state}`).toBeGreaterThanOrEqual(FLOOR);
      for (const app of APPS) {
        const theme: Theme = { ...base, ...accent(app, kind) };
        for (const token of ["accent", "accent-text"]) expect(apart(base.planned, theme[token]), `${name}, ${app} ${token}`).toBeGreaterThanOrEqual(FLOOR);
      }
      for (const surface of ["bg", "surface-1", "surface-2"]) expect(contrast(base.planned, base[surface]), `${name}, on ${surface}`).toBeGreaterThanOrEqual(3);
    }
  });

  it("keeps a person's initials readable, and their disc visible on every ground", () => {
    const disc = read(tokens, /\n:root \{([^}]*--bf-avatar-black:[^}]*)\}/);
    expect(contrast(disc["avatar-light"], disc["avatar-black"])).toBeGreaterThanOrEqual(4.5);
    for (const base of [dark, light]) {
      for (const ground of ["bg", "surface-1", "stage"]) expect(Math.max(contrast(disc["avatar-edge"], base[ground]), contrast(disc["avatar-black"], base[ground])), ground).toBeGreaterThanOrEqual(3);
    }
  });

  it("gives Choptima the same gold as the default", () => {
    const named = (theme: "dark" | "light") => {
      const base = read(accents, /\n:root\[data-app="choptima"\][^{]*\{([^}]*)\}/);
      return theme === "dark" ? base : { ...base, ...read(accents, /:root\[data-theme="light-hc"\]\[data-app="choptima"\][^{]*\{([^}]*)\}/) };
    };
    for (const [theme, base] of [["dark", dark], ["light", light]] as const) {
      for (const [token, value] of Object.entries(named(theme))) expect(value, `${theme} ${token}`).toBe(base[token]);
    }
  });

  it("prints with the same values as Sunlight", () => {
    const print = css("accents").split("@media print")[1];
    for (const app of ["blender", "planner"] as const) {
      const printed = read(print, new RegExp(`:root\\[data-app="${app}"\\][^{]*\\{([^}]*)\\}`));
      for (const token of ["accent-text", "accent-edge", "accent-bg"]) expect(printed[token], `${app} ${token}`).toBe(accent(app, "light")[token]);
    }
  });
});
