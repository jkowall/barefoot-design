import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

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

test("stands the menu at the edge of a centered page, and at the window's edge without one", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 800 });
  await page.goto("/");
  const menu = page.getByRole("dialog", { name: "Menu", exact: true });
  const fromRight = async () => {
    await page.getByRole("button", { name: "Open the menu", exact: true }).click();
    const box = await menu.boundingBox();
    const width = await page.evaluate(() => document.documentElement.clientWidth);
    await page.keyboard.press("Escape");
    return Math.round(width - (box?.x ?? 0) - (box?.width ?? 0));
  };
  const pad = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bf-content-pad")));
  expect(Math.abs(await fromRight() - pad)).toBeLessThanOrEqual(1);
  const width = await page.evaluate(() => { document.documentElement.style.setProperty("--bf-page-max", "900px"); return document.documentElement.clientWidth; });
  expect(Math.abs(await fromRight() - ((width - 900) / 2 + pad))).toBeLessThanOrEqual(1);
  // A window narrower than the page keeps the panel inside it.
  await page.setViewportSize({ width: 700, height: 800 });
  expect(await fromRight()).toBeGreaterThanOrEqual(0);
});

test("leaves no empty list or second line in a menu that holds only the apps", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open the apps" }).click();
  const menu = page.getByRole("dialog", { name: "Barefoot apps" });
  await expect(menu.locator(".bf-menu__list")).toHaveCount(0);
  await expect(menu.locator(".bf-menu__foot")).toHaveCSS("border-top-width", "0px");
  await expect(menu.getByRole("link", { name: /Choptima/ })).toBeVisible();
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

test("closes only the dialog on top with Escape", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit a tank" }).click();
  const tank = page.getByRole("dialog", { name: "Edit a tank" });
  const discard = page.getByRole("dialog", { name: "Discard the changes?" });
  await page.keyboard.press("Escape");
  await expect(discard).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(discard).toBeHidden();
  await expect(tank).toBeVisible();
});

test("offers a keyboard with a minus only where a value can be below zero", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel("Water temperature")).toHaveAttribute("inputmode", "text");
  await expect(page.getByLabel("Cell 3 in air")).toHaveAttribute("inputmode", "decimal");
  await page.getByLabel("Water temperature").fill("-1.50");
  await expect(page.getByLabel("Water temperature")).toHaveValue("-1.50");
});

test("keeps a long unit off the label, and lines up the boxes of a row", async ({ page }) => {
  for (const width of [340, 390, 1200]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const boxes = await page.getByRole("group", { name: "Drain and fill" }).locator(".bf-number").evaluateAll((all) => all.map((box) => {
      const text = document.createRange();
      text.selectNodeContents(box.querySelector(".bf-field__label > span")!);
      const label = text.getBoundingClientRect();
      const unit = box.querySelector(".bf-number__unit")!.getBoundingClientRect();
      const input = box.querySelector("input")!.getBoundingClientRect();
      const frame = box.getBoundingClientRect();
      return { height: Math.round(frame.height), input: Math.round(input.top), covered: label.right > unit.left && unit.right > label.left && label.bottom > unit.top && unit.bottom > label.top, inside: unit.left >= frame.left && unit.right <= frame.right };
    }));
    expect(boxes).toHaveLength(3);
    expect(boxes.map((box) => [box.covered, box.inside])).toEqual([[false, true], [false, true], [false, true]]);
    expect(new Set(boxes.map((box) => box.height)).size).toBe(1);
    expect(new Set(boxes.map((box) => box.input)).size).toBe(1);
  }
});

test("returns focus to the menu button after a dialog the menu opened", async ({ page }) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: "Open Sam Rivera's menu" });
  for (const close of ["Escape", "Enter"]) {
    await button.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("dialog", { name: "Menu", exact: true }).getByRole("button", { name: /Units/ }).click();
    const units = page.getByRole("dialog", { name: "Units" });
    await expect(units.getByRole("button", { name: "Close the units" })).toBeFocused();
    await page.keyboard.press(close);
    await expect(units).toHaveCount(0);
    await expect(button).toBeFocused();
  }
});

test("keeps a notice open until it is answered, however often Escape is pressed", async ({ page }) => {
  await page.goto("/");
  const opener = page.getByRole("button", { name: "Read the notice" });
  await opener.click();
  const notice = page.getByRole("dialog", { name: "Before you plan a dive" });
  for (let press = 0; press < 4; press += 1) await page.keyboard.press("Escape");
  await expect(notice).toBeVisible();
  const answer = notice.getByRole("button", { name: "I understand" });
  await expect(answer).toBeFocused();
  await answer.click();
  await expect(notice).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.click();
  await expect(notice).toBeVisible();
});

test("asks again when Escape is repeated over a dialog the app keeps open", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit a tank" }).click();
  const tank = page.getByRole("dialog", { name: "Edit a tank" });
  const discard = page.getByRole("dialog", { name: "Discard the changes?" });
  for (let press = 0; press < 3; press += 1) {
    await page.keyboard.press("Escape");
    await expect(discard).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(discard).toBeHidden();
    await expect(tank).toBeVisible();
  }
});

test("names the two ways out of a confirmation differently", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open the dialog" }).click();
  const names = await page.getByRole("dialog", { name: "Update the tank in this plan?" }).getByRole("button").evaluateAll((all) => all.map((button) => button.getAttribute("aria-label") ?? button.textContent));
  expect(names).toEqual(["Close", "Cancel", "Update the plan"]);
});

test("speaks the fuller names, the partly picked box, and a place's count", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("combobox", { name: "Source for the bottom gas", exact: true })).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("combobox", { name: "Source for the bottom gas" })).toHaveAccessibleDescription(/no longer saved/);
  expect(await page.getByRole("checkbox", { name: "All bailout tanks" }).evaluate((box: HTMLInputElement) => box.indeterminate)).toBe(true);
  await expect(page.getByRole("heading", { level: 3, name: /Drain the tank first/ })).toBeVisible();
  const places = page.getByTestId("app-planner").getByRole("navigation");
  await expect(places.getByRole("button", { name: /^Tanks\s*, 3 saved$/ })).toBeVisible();
  await expect(places.getByRole("button", { name: "Plan", exact: true })).toHaveAttribute("aria-current", "page");
});

test("opens a notice longer than the screen at its start, clear of the clock", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const device = await page.context().newCDPSession(page);
  await device.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 59, bottom: 34 } });
  await page.goto("/");
  await page.getByRole("button", { name: "Read the notice" }).click();
  const notice = page.getByRole("dialog", { name: "Before you plan a dive" });
  const title = notice.getByRole("heading", { name: "Before you plan a dive" });
  await expect(title).toBeInViewport({ ratio: 1 });
  await expect(title).toBeFocused();
  expect((await notice.boundingBox())?.y).toBeGreaterThanOrEqual(59);
  // The way on is still one Tab away, and the browser brings it into view.
  await page.keyboard.press("Tab");
  await expect(notice.getByRole("button", { name: "I understand" })).toBeFocused();
  await expect(notice.getByRole("button", { name: "I understand" })).toBeInViewport({ ratio: 1 });
});

// Chrome has no iPhone keyboard, so this shrinks the visible part of the page the way Safari does.
async function keyboard(page: Page, height: number): Promise<void> {
  await page.evaluate((covered) => {
    Object.defineProperty(window.visualViewport, "height", { configurable: true, get: () => window.innerHeight - covered });
    window.visualViewport?.dispatchEvent(new Event("resize"));
  }, height);
}

for (const [width, height, covered, insets] of [[393, 852, 336, { top: 59, bottom: 34 }], [375, 667, 260, { top: 20, bottom: 0 }], [820, 1180, 400, { top: 24, bottom: 20 }]] as const) {
  test(`keeps a dialog between the clock and the keyboard at ${String(width)} by ${String(height)}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const device = await page.context().newCDPSession(page);
    await device.send("Emulation.setSafeAreaInsetsOverride", { insets });
    await page.goto("/");
    await page.getByRole("button", { name: "Edit a tank" }).click();
    const tank = page.getByRole("dialog", { name: "Edit a tank" });
    const before = await tank.boundingBox();
    const pageTop = await page.evaluate(() => window.scrollY);
    const field = tank.getByRole("textbox").last();
    await field.focus();
    // Safari slides the page up under the dialog before it says that the visible part is smaller.
    await page.evaluate(() => { window.scrollBy(0, -150); });
    await keyboard(page, covered);
    const box = await tank.boundingBox();
    expect(box?.y).toBeGreaterThanOrEqual(insets.top);
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(height - covered + 0.5);
    expect(await page.evaluate(() => window.scrollY)).toBe(pageTop);
    await expect(field).toBeFocused();
    const typed = await field.boundingBox();
    expect(typed?.y).toBeGreaterThanOrEqual(box?.y ?? 0);
    expect((typed?.y ?? 0) + (typed?.height ?? 0)).toBeLessThanOrEqual(height - covered);
    // Where there is room for it, the way on shows without scrolling.
    if (height > 700) {
      const save = await tank.getByRole("button", { name: "Save the tank" }).boundingBox();
      expect((save?.y ?? 0) + (save?.height ?? 0)).toBeLessThanOrEqual(height - covered);
    }
    // Everything goes back once the keyboard closes.
    await keyboard(page, 0);
    expect(await tank.boundingBox()).toEqual(before);
  });
}

test("keeps the menu clear of the clock on a short phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 330 });
  const device = await page.context().newCDPSession(page);
  await device.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 59, bottom: 34 } });
  await page.goto("/");
  await page.getByRole("button", { name: "Open the menu", exact: true }).click();
  expect((await page.getByRole("dialog", { name: "Menu", exact: true }).boundingBox())?.y).toBeGreaterThanOrEqual(59);
});

test("shows every digit of a long number in a row", async ({ page }) => {
  for (const width of [320, 390, 1200]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const row = page.getByRole("group", { name: "Target" });
    const field = row.getByLabel("Pressure");
    const hidden = () => row.locator("input").evaluateAll((all) => all.map((input) => input.scrollWidth - input.clientWidth).filter((over) => over > 0));
    const size = async () => { const box = await row.boundingBox(); return [box?.width, box?.height]; };
    const short = await size();
    for (const value of ["3000.25", "2265.34772736", "3000"]) {
      await field.fill(value);
      await expect(field).toBeFocused();
      expect(await hidden()).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    }
    expect(await size()).toEqual(short);
    // Turning the phone changes the room there is.
    await field.fill("2265.34772736");
    await page.setViewportSize({ width: 320, height: 900 });
    await expect.poll(hidden).toEqual([]);
  }
});
