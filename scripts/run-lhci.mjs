import { chromium } from "@playwright/test";
import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import assert from "node:assert/strict";

const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "4173"],
  {
    env: {
      ...process.env,
      SQLITE_PATH: "./drizzle/e2e.db",
      ADMIN_TOKEN: "e2e-secret",
    },
    stdio: "inherit",
  },
);
const base = "http://127.0.0.1:4173";
const thresholds = {
  performance: 0.9,
  accessibility: 0.9,
  "best-practices": 0.9,
  seo: 0.9,
};
let chrome;
try {
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(base)).ok) break;
    } catch {}
    if (server.exitCode !== null || i === 119)
      throw Error("Preview startup failed");
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  chrome = await launch({
    chromePath: chromium.executablePath(),
    chromeFlags: [
      "--headless=new",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
    ],
  });
  await fs.mkdir(".lighthouseci", { recursive: true });
  const failures = [];
  for (const route of ["/", "/admin"]) {
    const results = [];
    for (let i = 0; i < 3; i++) {
      const result = await lighthouse(
        base + route,
        {
          port: chrome.port,
          output: "json",
          logLevel: "error",
          onlyCategories: Object.keys(thresholds),
        },
        {
          extends: "lighthouse:default",
          settings: {
            formFactor: "desktop",
            screenEmulation: {
              mobile: false,
              width: 1350,
              height: 940,
              deviceScaleFactor: 1,
              disabled: false,
            },
            throttlingMethod: "simulate",
          },
        },
      );
      assert.ok(result?.lhr, "Missing Lighthouse result");
      const report = result.lhr;
      await fs.writeFile(
        `.lighthouseci/${route === "/" ? "dashboard" : "admin"}-${i}.json`,
        JSON.stringify(report),
      );
      assert.ok(!report.runtimeError, JSON.stringify(report.runtimeError));
      assert.ok(
        Number.isFinite(report.audits["first-contentful-paint"].numericValue) &&
          report.audits["first-contentful-paint"].numericValue > 0,
        "No first paint",
      );
      results.push(report);
    }
    for (const [category, min] of Object.entries(thresholds)) {
      const scores = results.map((r) => r.categories[category]?.score);
      assert.ok(
        scores.every((s) => Number.isFinite(s) && s >= 0 && s <= 1),
        "Invalid score",
      );
      scores.sort((a, b) => a - b);
      console.log(route, category, scores);
      if (scores[1] < min)
        failures.push(`${route}: median ${category} below ${min}`);
    }
    for (const [audit, max] of [
      ["cumulative-layout-shift", 0.1],
      ["largest-contentful-paint", 2500],
      ["total-blocking-time", 300],
    ]) {
      const values = results
        .map((r) => r.audits[audit]?.numericValue)
        .sort((a, b) => a - b);
      console.log(route, audit, values);
      if (!values.every(Number.isFinite) || values[1] > max)
        failures.push(`${route}: median ${audit} exceeds ${max}`);
    }
  }
  assert.deepEqual(failures, [], "Lighthouse budgets failed");
} finally {
  if (chrome) await chrome.kill();
  server.kill("SIGTERM");
}
