import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const APPS = { choptima: "rgb(233, 185, 73)", blender: "rgb(143, 220, 242)", planner: "rgb(253, 224, 176)" } as const;
/** The accent as text on the stage in Sunlight. */
const STAGE_TEXT = { choptima: "rgb(94, 65, 0)", blender: "rgb(18, 58, 92)", planner: "rgb(67, 29, 1)" } as const;

for (const theme of ["dark", "light-hc"]) {
  for (const width of [390, 1200]) {
    test(`has no accessibility failures or sideways scrolling: ${theme}, ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?theme=${theme}`);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target).join(", ")}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    });
  }
}

for (const app of Object.keys(APPS) as (keyof typeof APPS)[]) {
  test(`gives ${app} its own accent, on the root element and inside a page`, async ({ page }) => {
    await page.goto(`/?app=${app}`);
    await expect(page.locator("html")).toHaveAttribute("data-app", app);
    await expect(page.getByRole("button", { name: "Calculate", exact: true }).nth(1)).toHaveCSS("background-color", APPS[app]);
    // Inside a page that is another app's: the sample's own accent wins.
    for (const sample of ["choptima", "blender", "planner"] as const) await expect(page.getByTestId(`app-${sample}`).locator(".bf-button--primary")).toHaveCSS("background-color", APPS[sample]);

    await page.goto(`/?app=${app}&theme=light-hc`);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light-hc");
    for (const sample of ["choptima", "blender", "planner"] as const) await expect(page.getByTestId(`app-${sample}`).locator(".bf-stage .bf-badge")).toHaveCSS("color", STAGE_TEXT[sample]);
  });
}

test("opens the menu and closes it with Escape, the close button and a press outside", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await page.goto("/");
  const menu = page.getByRole("dialog", { name: "Menu", exact: true });
  const open = async () => { await page.getByRole("button", { name: "Open the menu", exact: true }).click(); await expect(menu).toBeVisible(); };
  await open(); await page.keyboard.press("Escape"); await expect(menu).toBeHidden();
  await open(); await menu.getByRole("button", { name: "Close" }).click(); await expect(menu).toBeHidden();
  await open(); await page.mouse.click(20, 700); await expect(menu).toBeHidden();
});

test("opens the menu from the initials, and gives a row with an address a real link", async ({ page }) => {
  await page.goto("/");
  const initials = page.getByRole("button", { name: "Open Sam Rivera's menu" });
  await expect(initials).toHaveText("SR");
  await initials.click();
  const menu = page.getByRole("dialog", { name: "Menu", exact: true });
  await expect(menu.getByRole("link", { name: "Settings", exact: true })).toHaveAttribute("href", "#settings");
  await expect(menu.getByRole("link", { name: "Settings", exact: true })).not.toHaveAttribute("target");
  const guide = menu.getByRole("link", { name: "Guide (opens in a new tab)" });
  await expect(guide).toHaveAttribute("target", "_blank");
  await expect(guide).toHaveAttribute("rel", "noopener noreferrer");
  await expect(menu.getByRole("button", { name: /Units/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(initials).toBeFocused();
});

test("opens a confirmation on Cancel, so a stray Enter changes nothing", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open the dialog" }).click();
  await expect(page.getByRole("dialog").locator("[data-dialog-cancel]")).toBeFocused();
});

test("keeps what was typed exactly as typed", async ({ page }) => {
  await page.goto("/");
  const field = page.getByLabel("Oxygen");
  await field.fill("018.50");
  await expect(field).toHaveValue("018.50");
});
