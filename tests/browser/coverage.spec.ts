import { test, expect } from "@playwright/test";
import { toolList } from "../../src/content/tools";

test("all toolkit entries load a matching heading", async ({ page }) => {
  for (const tool of toolList) {
    await page.goto("/tools/" + tool.id);
    await expect(
      page.getByRole("heading", { name: tool.title, exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "This page could not load" }),
    ).toHaveCount(0);
  }
});
test("loads an instructional diagram, plans a goal, and saves interview practice", async ({
  page,
}) => {
  await page.goto("/courses/networking/network-models");
  await expect(page.locator("figure img")).toBeVisible();
  await page.goto("/planner");
  await page.getByLabel("Milestone").fill("Complete routing lab");
  await page.getByLabel("Scheduled date").fill("2030-11-30");
  await page.getByRole("button", { name: "Add milestone" }).click();
  await expect(page.getByText(/Complete routing lab ·/)).toBeVisible();
  await page.getByRole("button", { name: "Study notifications" }).click();
  await expect(
    page.getByRole("dialog").getByText(/Complete routing lab/),
  ).toBeVisible();
  await page.goto("/interviews?id=no-internet");
  await expect(
    page.getByRole("heading", {
      name: "How would you troubleshoot a computer without internet access?",
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reveal sample answer" }).click();
  await expect(page.getByText(/I’d ask whether other devices/)).toBeVisible();
  await page
    .getByLabel("Practice response")
    .fill(
      "I would compare the link status and the IP configuration with a healthy client.",
    );
  await page.getByRole("button", { name: "Save text and rubric" }).click();
  await expect(
    page.getByText("Practice response saved on this device."),
  ).toBeVisible();
  const history = page
    .getByRole("heading", { name: "Practice history" })
    .locator("..");
  await history
    .getByText(/How would you troubleshoot a computer without internet access/)
    .click();
  await expect(
    history.getByText(
      "I would compare the link status and the IP configuration with a healthy client.",
    ),
  ).toBeVisible();
});
test("captures the clean dashboard in both themes when requested", async ({
  page,
}) => {
  test.skip(
    process.env.HUB_CAPTURE !== "1",
    "Screenshots are generated on demand.",
  );
  await page.setViewportSize({ width: 1366, height: 975 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Build a career in IT." }),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: "docs/screenshots/dashboard-light.png",
    animations: "disabled",
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.screenshot({
    path: "docs/screenshots/dashboard-mobile-dark.png",
    animations: "disabled",
  });
});
