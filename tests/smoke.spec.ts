import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { siteConfig } from "../src/config";

// One-page PDF fixture; the suite never fetches the live resume.
const resume = Buffer.from(
  "JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCAzMDAgMzAwXSAvUmVzb3VyY2VzIDw8IC9Gb250IDw8IC9GMSA1IDAgUiA+PiA+PiAvQ29udGVudHMgNCAwIFIgPj4KZW5kb2JqCjQgMCBvYmoKPDwgL0xlbmd0aCA0NiA+PgpzdHJlYW0KQlQgL0YxIDE4IFRmIDQwIDIwMCBUZCAoRml4dHVyZSByZXN1bWUpIFRqIEVUCmVuZHN0cmVhbQplbmRvYmoKNSAwIG9iago8PCAvVHlwZSAvRm9udCAvU3VidHlwZSAvVHlwZTEgL0Jhc2VGb250IC9IZWx2ZXRpY2EgPj4KZW5kb2JqCnhyZWYKMCA2CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDAwOSAwMDAwMCBuIAowMDAwMDAwMDU4IDAwMDAwIG4gCjAwMDAwMDAxMTUgMDAwMDAgbiAKMDAwMDAwMDI0MSAwMDAwMCBuIAowMDAwMDAwMzM2IDAwMDAwIG4gCnRyYWlsZXIKPDwgL1NpemUgNiAvUm9vdCAxIDAgUiA+PgpzdGFydHhyZWYKNDA2CiUlRU9GCg==",
  "base64"
);

test.beforeEach(async ({ page }) => {
  await page.route(siteConfig.resume.url, route => route.fulfill({ contentType: "application/pdf", body: resume }));
  await page.route("**/relay-buRP/**", route => route.abort());
});

test("navigation and language switching preserve the current page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Experience", exact: true }).click();
  await expect(page).toHaveURL("/experience");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Experience");

  await page.getByRole("button", { name: "Select language" }).click();
  await page.getByRole("menuitemradio", { name: /简体中文/ }).click();
  await expect(page).toHaveURL(`/zh-SG/${encodeURIComponent("经历")}`);
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-SG");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("工作经历");

  await page.getByRole("button", { name: "选择语言" }).click();
  await page.getByRole("menuitemradio", { name: /English/ }).click();
  await expect(page).toHaveURL("/experience");
  await expect(page.locator("html")).toHaveAttribute("lang", "en-SG");
});

test("the email link opens the existing dialog and regains focus", async ({ page }) => {
  await page.goto("/");
  const triggers = [
    page.getByRole("main").getByRole("link", { name: "Email me" }),
    page.getByRole("navigation").getByRole("link", { name: "Email", exact: true })
  ];

  for (const trigger of triggers) {
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(`a[href="mailto:${siteConfig.email}"]`)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});

test("the mobile homepage email link hands off to the mail app", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const email = page.getByRole("main").getByRole("link", { name: "Email me" });
  await expect(email).toHaveAttribute("href", `mailto:${siteConfig.email}`);
  await expect(email).not.toHaveAttribute("aria-haspopup");
  const click = await email.evaluateHandle(link => {
    const wasIntercepted = new Promise<boolean>(resolve => {
      document.addEventListener(
        "click",
        event => {
          if (!(event.target instanceof Node) || !link.contains(event.target)) return;
          resolve(event.defaultPrevented);
          event.preventDefault();
        },
        { once: true }
      );
    });
    return { wasIntercepted };
  });
  await email.click();
  expect(await click.evaluate(({ wasIntercepted }) => wasIntercepted)).toBe(false);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("resume dialog renders and downloads the PDF", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  const { promise: resumeReady, resolve: releaseResume } = Promise.withResolvers<void>();
  await page.route(siteConfig.resume.url, async route => {
    await resumeReady;
    await route.fulfill({ contentType: "application/pdf", body: resume });
  });
  await page.goto("/");
  const trigger = page.getByRole("link", { name: "View resume" });
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: "Here's my resume" });
  await expect(dialog).toBeVisible();
  const status = dialog.getByRole("status");
  const preview = dialog.locator("[aria-busy] > div");
  await expect(status).toHaveText("Loading resume...");
  await expect(preview).toHaveCSS("opacity", "0");
  const loadingHeight = await dialog.evaluate(element => element.getBoundingClientRect().height);
  releaseResume();
  await expect(dialog.locator(".react-pdf__Page__canvas")).toBeVisible();
  await expect(status).toBeEmpty();
  await expect(preview).toHaveCSS("opacity", "1");
  expect(await dialog.evaluate(element => element.getBoundingClientRect().height)).toBeCloseTo(loadingHeight);
  const downloadPromise = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "Download" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("Yip_JunKai_Resume.pdf");
  expect(await readFile(await download.path())).toEqual(resume);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("resume dialog stays open when the PDF cannot be loaded", async ({ page }) => {
  await page.route(siteConfig.resume.url, route => route.fulfill({ status: 404 }));
  await page.goto("/");

  const trigger = page.getByRole("link", { name: "View resume" });
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: "Here's my resume" });
  await expect(dialog.getByText("The resume could not be loaded.")).toBeVisible();
  await expect(dialog.getByRole("status")).toBeEmpty();
  await expect(dialog.getByRole("button", { name: "Download" })).toBeEnabled();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("mobile menu navigates and changes the theme", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const menu = page.getByLabel("Toggle navigation menu");
  const disclosure = page.locator("details").filter({ has: menu });
  const opening = await disclosure.evaluateHandle(element => {
    const panel = element.querySelector("nav");
    const firstLink = panel?.querySelector("a");
    if (!panel || !firstLink) throw new Error("Missing mobile navigation");

    function animationStart(target: Element) {
      return new Promise<number>(resolve => {
        target.addEventListener("animationstart", event => resolve(event.timeStamp), { once: true });
      });
    }

    return { panel: animationStart(panel), firstLink: animationStart(firstLink) };
  });
  await menu.click();
  await expect(disclosure).toHaveAttribute("open", "");
  expect(await opening.evaluate(async ({ panel, firstLink }) => (await firstLink) - (await panel))).toBeGreaterThan(0);

  await page.getByRole("button", { name: "Change theme to dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Change theme to light" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page).toHaveURL("/projects");
  await expect(disclosure).not.toHaveAttribute("open");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Projects");
});

test.describe("mobile controls without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test("the résumé link requests the PDF directly", async ({ page }) => {
    await page.goto("/");
    const [request] = await Promise.all([
      page.waitForRequest(request => request.isNavigationRequest() && request.url() === siteConfig.resume.url),
      page.getByRole("link", { name: "View resume" }).click()
    ]);
    expect(request.method()).toBe("GET");
  });

  for (const { home, projects } of [
    { home: "/", projects: "/projects" },
    { home: "/zh-SG", projects: `/zh-SG/${encodeURIComponent("项目")}` }
  ]) {
    test(`opens the native menu and exposes contact links from ${home}`, async ({ page }) => {
      await page.goto(home);
      const main = page.getByRole("main");
      await expect(main.getByRole("link").and(main.locator(`a[href="mailto:${siteConfig.email}"]`))).toBeVisible();
      await expect(main.locator(`a[href="${siteConfig.resume.url}"]`)).toBeVisible();

      const menu = page.locator("details");
      const projectsLink = menu.locator(`a[href="${projects}"]`);
      await expect(projectsLink).toBeHidden();
      await menu.locator("summary").press("Enter");
      await expect(menu).toHaveAttribute("open", "");
      await expect(menu.locator(`a[href="mailto:${siteConfig.email}"]`)).toBeVisible();
      await projectsLink.click();
      await expect(page).toHaveURL(projects);
    });
  }
});

test("theme switching reveals the new theme and skips the animation with reduced motion", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/");

  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Change theme to dark" }).press("Enter");
  await expect
    .poll(() => root.evaluate(element => getComputedStyle(element, "::view-transition-new(root)").animationName))
    .toBe("theme-reveal");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(root).not.toHaveAttribute("data-theme-reveal");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Change theme to light" }).click();
  await expect(root).toHaveAttribute("data-theme", "light");
  await expect(root).not.toHaveAttribute("data-theme-reveal");
});

test("gutter poems stay outside the content and remain static with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");

  const canvas = page.locator("canvas[aria-hidden='true']");
  await expect(canvas).toHaveCSS("pointer-events", "none");
  await expect
    .poll(() =>
      canvas.evaluate(element => {
        const layer = element as HTMLCanvasElement;
        const context = layer.getContext("2d");
        const shell = document.getElementById("portfolio-shell")?.getBoundingClientRect();
        if (!context || !shell || layer.width === 1) return null;

        const scale = layer.width / layer.clientWidth;
        const left = Math.round(shell.left * scale);
        const right = Math.round(shell.right * scale);
        const hasInk = (start: number, end: number) =>
          context.getImageData(start, 0, end - start, layer.height).data.some((value, index) => index % 4 === 3 && value > 0);

        return [hasInk(0, left), hasInk(left, right), hasInk(right, layer.width)];
      })
    )
    .toEqual([true, false, true]);

  const staticFrame = await canvas.evaluate(element => (element as HTMLCanvasElement).toDataURL());
  await page.mouse.click(30, 120);
  const afterClick = await canvas.evaluate(
    element =>
      new Promise<string>(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve((element as HTMLCanvasElement).toDataURL())))
      )
  );
  expect(afterClick).toBe(staticFrame);

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(canvas).toHaveAttribute("width", "1");
});
