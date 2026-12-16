import { test, expect } from "@playwright/test";
test("public API never returns identifying row fields and malformed filters fail closed", async ({
  request,
}) => {
  const result = await request.get("/api/records");
  expect(result.ok()).toBeTruthy();
  const data = await result.json();
  for (const row of data.rows)
    expect(Object.keys(row).sort()).toEqual([
      "count",
      "violation_count",
      "violation_types_json",
    ]);
  for (const query of [
    "violationCount=bad",
    "dateFrom=2026-02-30",
    "type=unknown",
  ])
    expect((await request.get("/api/records?" + query)).status()).toBe(400);
  const csv = await request.get("/api/records/export.csv");
  expect(await csv.text()).not.toMatch(/name|violation_date|pdf_url/);
});
test("dashboard handles rejected requests without stale record display", async ({
  page,
}) => {
  await page.route("**/api/records?*", (route) =>
    route.fulfill({ status: 503, body: "unavailable" }),
  );
  await page.goto("/");
  await expect(page.getByText("資料讀取失敗，請重新整理。")).toBeVisible();
  await expect(page.getByTestId("record-row")).toHaveCount(0);
});

test("synthetic aggregate table visual regression", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("record-row")).toHaveCount(2);
  await expect(page.locator("table")).toHaveScreenshot("aggregate-table.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.005,
  });
});
test("approved aggregate statistics render without client JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    const response = await page.goto("/");
    expect(response?.headers()["cache-control"]).toContain("no-store");
    await expect(page.getByTestId("total-records")).toHaveText("2");
    await expect(page.getByTestId("announcement-count")).toHaveText("2");
    await expect(page.getByText("忠孝東路一段：2 筆")).toBeVisible();
  } finally {
    await context.close();
  }
});
