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

  const menu = page.getByLabel("Toggle navigation menu");
  const contact = page.getByRole("link", { name: "Email me" });
  const contactElement = await contact.elementHandle();
  const projectsLink = page.getByRole("link", { name: "Projects", exact: true });
  const panelLink = page.locator("details a").filter({ hasText: "Projects" });
  await menu.focus();
  await panelLink.evaluate(link => link.focus());
  await expect(menu).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(contact).toBeFocused();

  await menu.press("Enter");
  await projectsLink.focus();
  await contactElement.evaluate(button => button.focus());
  await expect(projectsLink).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await panelLink.evaluate(link => link.focus());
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

  test("the sidebar email link shows its external-link icon without JavaScript", async ({ page }) => {
    await page.goto("/");
    const email = page.getByRole("navigation").getByRole("link", { name: "Email", exact: true });
    await expect(email).toHaveAttribute("href", `mailto:${siteConfig.email}`);
    await expect(email.locator("noscript svg")).toBeVisible();
  });

  for (const { path, locale, title, destination } of [
    { path: "/missing-page", locale: "en-SG", title: "Page not found", destination: "/projects" },
    { path: "/blog/missing-post", locale: "en-SG", title: "Page not found", destination: "/projects" },
    { path: "/zh-SG/missing-page", locale: "zh-SG", title: "找不到页面", destination: `/zh-SG/${encodeURIComponent("项目")}` },
    { path: "/zh-SG/博客/missing-post", locale: "zh-SG", title: "找不到页面", destination: `/zh-SG/${encodeURIComponent("项目")}` },
    { path: "/zh-SG/missing.pdf", locale: "zh-SG", title: "找不到页面", destination: `/zh-SG/${encodeURIComponent("项目")}` }
  ]) {
    test(`404 recovery loads without JavaScript at ${path}`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");

      const main = page.getByRole("main");
      await expect(main.getByRole("heading", { level: 1, name: title })).toBeVisible();
      const links = main.getByRole("navigation").getByRole("link");
      await expect(links).toHaveCount(4);
      const projects = links.filter({ hasText: locale === "en-SG" ? "Projects" : "项目" });
      await expect(projects).toHaveAttribute("href", destination);
      await projects.click();
      await expect(page).toHaveURL(destination);
      await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
    });
  }
});
