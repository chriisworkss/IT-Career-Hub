import { expect, test } from "@playwright/test";

test("dashboard, desktop navigation, search, themes, and keyboard focus", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Build a career in IT." }),
  ).toBeVisible();
  await expect(page.getByText("0 attempts")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Control+k");
  const search = page.getByRole("combobox", { name: "Search workspace" });
  await expect(search).toBeFocused();
  await search.fill("IPv4 subnet calculator");
  await expect(
    page.getByRole("option", { name: /IPv4 subnet calculator/ }),
  ).toBeVisible();
  await search.press("Enter");
  await expect(
    page.getByRole("heading", { name: "IPv4 subnet calculator" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Calculate" }).click();
  await expect(page.getByText("192.0.2.64", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Toggle light or dark theme" })
    .click();
  const mode = await page.locator("html").getAttribute("data-theme");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", mode!);
  await page
    .getByRole("button", { name: "Toggle light or dark theme" })
    .click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme",
    mode === "dark" ? "light" : "dark",
  );
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Courses", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Course library" }),
  ).toBeVisible();
});

test("layout remains within the viewport at supported widths", async ({
  page,
}) => {
  for (const width of [360, 390, 768, 1024, 1366, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Build a career in IT." }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Flashcards", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Flashcards", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("completes and bookmarks a lesson and edits an associated note", async ({
  page,
}) => {
  await page.goto("/courses/networking/ipv4-subnetting");
  await expect(
    page.getByRole("heading", { name: "IPv4 addressing and subnetting" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Bookmark", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Bookmarked", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Mark lesson complete" }).click();
  await expect(
    page.getByRole("button", { name: "Completed", exact: true }),
  ).toBeDisabled();
  await page
    .getByLabel("Personal lesson notes")
    .fill("The subnet begins at .64");
  await page.getByRole("button", { name: "Save notes" }).click();
  await expect(
    page.getByRole("status").getByText("Lesson notes saved."),
  ).toBeVisible();
  await page.goto("/notes?id=lesson-ipv4-subnetting");
  await expect(page.getByLabel("Note body")).toHaveValue(
    "The subnet begins at .64",
  );
  await page.getByLabel("Note body").fill("Verify with the block size.");
  await page.getByRole("button", { name: "Save note", exact: true }).click();
  await expect(
    page.getByRole("status").getByText("Saved on this device."),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Note body")).toHaveValue(
    "Verify with the block size.",
  );
  await page.goto("/courses?bookmarks=1");
  await expect(
    page.getByRole("link", { name: /IPv4 addressing and subnetting/ }),
  ).toBeVisible();
});

test("starts, restores, submits, and reviews an examination", async ({
  page,
}) => {
  await page.goto("/exams");
  await page
    .getByRole("combobox", { name: "Mode", exact: true })
    .selectOption({ label: "CCNA Routing Review" });
  await page.getByLabel("Question count").fill("1");
  await page.getByRole("button", { name: "Start session" }).click();
  await expect(
    page.getByRole("heading", { name: "CCNA Routing Review", exact: true }),
  ).toBeVisible();
  const expected = (await page
    .getByText("The virtual address .1", { exact: true })
    .isVisible())
    ? "The virtual address .1"
    : "198.51.100.64/26";
  await page.getByRole("radio", { name: expected, exact: true }).click();
  await expect(
    page.getByRole("radio", { name: expected, exact: true }),
  ).toBeChecked();
  await page.getByRole("button", { name: "Flag question" }).click();
  await expect(page.getByRole("button", { name: "Remove flag" })).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("radio", { name: expected, exact: true }),
  ).toBeChecked();
  await page.getByRole("button", { name: "Submit examination" }).click();
  await expect(
    page.getByRole("heading", { name: "Examination results" }),
  ).toBeVisible();
  await expect(page.getByText("100% · Practice threshold met")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Review related lesson" }),
  ).toBeVisible();
});

test("rates a flashcard and persists the review", async ({ page }) => {
  await page.goto("/flashcards?deck=networking&card=card-ipv4-subnetting");
  await expect(
    page.getByRole("heading", {
      name: "What is the network address for 192.0.2.77/26?",
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Show answer" }).click();
  await expect(page.getByText(/The block size is 64/)).toBeVisible();
  await page.getByRole("button", { name: "3 · Good" }).click();
  await expect(page.getByText("Review complete")).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("listitem").getByText(/Good · What is the network address/),
  ).toBeVisible();
});

test("completes a lab, executes SQLite, and saves a topology", async ({
  page,
}) => {
  await page.goto("/labs/address-plan");
  await page.getByRole("checkbox", { name: /Recorded all three/ }).click();
  await expect(
    page.getByRole("checkbox", { name: /Recorded all three/ }),
  ).toBeChecked();
  await page.getByRole("checkbox", { name: /Verified no overlap/ }).click();
  await page.getByRole("button", { name: "Mark lab complete" }).click();
  await expect(page.getByRole("button", { name: "Completed" })).toBeDisabled();
  await page.goto("/tools/sql");
  await page.getByRole("button", { name: "Run query" }).click();
  await expect(
    page.getByRole("cell", { name: "Gateway unavailable" }),
  ).toBeVisible();
  await page.goto("/tools/topology");
  await page.getByLabel("Topology name").fill("Practice network");
  await page.getByRole("button", { name: "Add device" }).click();
  await page.getByLabel("Label", { exact: true }).fill("Training router");
  await page.getByRole("button", { name: "Save topology" }).click();
  await expect(
    page.getByRole("status").getByText("Topology saved."),
  ).toBeVisible();
  await page.reload();
  await page
    .getByRole("button", { name: "Practice network", exact: true })
    .click();
  await expect(page.getByLabel("Topology name")).toHaveValue(
    "Practice network",
  );
  await expect(page.getByText(/Training router/).first()).toBeVisible();
});

test("adds and filters a job application and saves a résumé", async ({
  page,
}) => {
  await page.goto("/jobs");
  await page.getByRole("button", { name: "New application" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Company").fill("Training company");
  await dialog.getByLabel("Job title").fill("Junior IT Support");
  await dialog
    .getByRole("combobox", { name: "Status", exact: true })
    .selectOption("Applied");
  await dialog.getByRole("button", { name: "Save application" }).click();
  await expect(
    page.getByRole("button", { name: "Training company · Junior IT Support" }),
  ).toBeVisible();
  await page
    .getByRole("combobox", { name: "Status", exact: true })
    .selectOption("Accepted");
  await expect(page.getByText("No matching applications")).toBeVisible();
  await page.goto("/career");
  await page.getByRole("button", { name: "Résumé", exact: true }).click();
  await page.getByLabel("Full name").fill("Practice Learner");
  await page
    .getByLabel("Technical skills")
    .fill("IPv4 subnetting and incident documentation");
  await page.getByRole("button", { name: "Save résumé" }).click();
  await expect(
    page.getByRole("status").getByText("Résumé saved on this device."),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Résumé", exact: true }).click();
  await expect(page.getByLabel("Full name")).toHaveValue("Practice Learner");
});

test("exports, clears, validates, and restores personal data", async ({
  page,
}, info) => {
  await page.goto("/notes");
  await page.getByRole("button", { name: "New note" }).click();
  await page.getByLabel("Title", { exact: true }).fill("Backup exercise");
  await page.getByLabel("Note body").fill("Keep a private local copy.");
  await page.getByRole("button", { name: "Save note", exact: true }).click();
  await expect(page.getByText("Saved on this device.")).toBeVisible();
  await page.goto("/settings");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Export backup", exact: true }).click(),
  ]);
  const location = info.outputPath("workspace.json");
  await download.saveAs(location);
  await page
    .getByRole("button", { name: "Reset all application data" })
    .click();
  await page.getByRole("button", { name: "Confirm reset" }).click();
  await expect(page.getByText("Local workspace data reset.")).toBeVisible();
  await page.getByLabel("Import backup JSON").setInputFiles(location);
  await expect(page.getByText(/Backup validated/)).toBeVisible();
  await page
    .getByRole("button", { name: "Replace selected categories" })
    .click();
  await page.getByRole("button", { name: "Confirm replace" }).click();
  await expect(page.getByText("Backup restored.")).toBeVisible();
  await page.goto("/notes");
  await expect(
    page.getByRole("button", { name: "Backup exercise" }),
  ).toBeVisible();
});

test("loads a direct route, notes, and SQL WebAssembly offline after installation", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.goto("/courses/networking/ipv4-subnetting");
  await expect(page.getByText(/Offline · Personal data/)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "IPv4 addressing and subnetting" }),
  ).toBeVisible();
  await page.getByLabel("Personal lesson notes").fill("Offline lesson note");
  await page.getByRole("button", { name: "Save notes" }).click();
  await page.goto("/tools/sql");
  await expect(
    page.getByRole("heading", { name: "SQL playground" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Run query" }).click();
  await expect(
    page.getByRole("cell", { name: "Gateway unavailable" }),
  ).toBeVisible();
  await page.goto("/notes?id=lesson-ipv4-subnetting");
  await expect(page.getByLabel("Note body")).toHaveValue("Offline lesson note");
});
