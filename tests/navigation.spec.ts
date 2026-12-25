import { expect, test } from "@playwright/test";
import { siteConfig } from "../src/config";

const destinations = [
  { label: "Experience", path: "/experience" },
  { label: "Projects", path: "/projects" },
  { label: "Blog", path: "/blog" }
];

const navigationBudgetMs = 500;

for (const { label, path } of destinations) {
  test(`Home → ${label} swaps content without a loading frame`, async ({ page }, testInfo) => {
    await page.goto("/");
    const timeOrigin = await page.evaluate(() => performance.timeOrigin);
    const transition = await page.evaluateHandle(
      ({ label, navigationBudgetMs }) => {
        const result = new Promise<{ elapsedMs: number; reachedDestination: boolean; showedLoading: boolean }>(resolve => {
          document.addEventListener(
            "click",
            event => {
              let showedLoading = false;

              // Sample before paint so a loading state between the click and the new page is observable.
              function sampleFrame() {
                const heading = document.querySelector("main h1");
                const visibleHeading = heading?.checkVisibility({ opacityProperty: true, visibilityProperty: true });
                const visibleLoading = Array.from(
                  document.querySelectorAll('main :is([role="status"], [role="progressbar"], [aria-busy="true"], progress)')
                ).some(element => element.checkVisibility({ opacityProperty: true, visibilityProperty: true }));

                showedLoading ||= !visibleHeading || visibleLoading;
                const reachedDestination = Boolean(visibleHeading && heading?.textContent?.trim() === label);
                const elapsedMs = performance.now() - event.timeStamp;

                if (reachedDestination || elapsedMs >= navigationBudgetMs) {
                  resolve({ elapsedMs, reachedDestination, showedLoading });
                } else {
                  requestAnimationFrame(sampleFrame);
                }
              }

              requestAnimationFrame(sampleFrame);
            },
            { capture: true, once: true }
          );
        });

        return { result };
      },
      { label, navigationBudgetMs }
    );

    await page.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole("heading", { level: 1, name: label, exact: true })).toBeVisible();
    expect(await page.evaluate(() => performance.timeOrigin), "The browser document should stay loaded").toBe(timeOrigin);

    const { elapsedMs, reachedDestination, showedLoading } = await transition.evaluate(({ result }) => result);
    const timing = `Click → visible heading: ${Math.round(elapsedMs)} ms`;
    testInfo.annotations.push({ type: "navigation", description: timing });
    expect(reachedDestination, `Destination heading should appear within ${navigationBudgetMs} ms`).toBe(true);
    expect(elapsedMs, timing).toBeLessThanOrEqual(navigationBudgetMs);
    expect(showedLoading, "The main heading should stay visible without a loading indicator").toBe(false);
  });
}

test("the mobile menu keeps focus off the covered page and returns it on Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const menu = page.getByRole("button", { name: "Toggle navigation menu" });
  const contact = page.getByRole("button", { name: "Email me" });
  const contactElement = await contact.elementHandle();
  const projectsLink = page.getByRole("link", { name: "Projects", exact: true });
  await menu.focus();
  await projectsLink.evaluate(link => link.focus());
  await expect(menu).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(contact).toBeFocused();

  await menu.press("Enter");
  await projectsLink.focus();
  await contactElement.evaluate(button => button.focus());
  await expect(projectsLink).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await projectsLink.evaluate(link => link.focus());
  await expect(menu).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(contact).toBeFocused();
});

test.describe("page discovery without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("main navigation links lead to successful pages with headings and canonicals", async ({ page }) => {
    await page.goto("/");
    for (const { label, path } of destinations) {
      await expect(page.getByRole("link", { name: label, exact: true })).toHaveAttribute("href", path);
    }

    for (const { label, path } of destinations) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      await expect(page.getByRole("heading", { level: 1, name: label, exact: true })).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new URL(path, siteConfig.url).href);
    }
  });
});
