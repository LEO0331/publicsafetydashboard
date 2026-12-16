import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import Database from "better-sqlite3";

test("records query filters by violation count, type, location, and date", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "psd-api-"));
  const dbPath = path.join(dir, "test.db");
  process.env.SQLITE_PATH = dbPath;
  const db = new Database(dbPath);
  const migrationsDir = path.join(process.cwd(), "drizzle", "migrations");
  for (const file of readdirSync(migrationsDir)
    .filter((name) => name.endsWith(".sql"))
    .sort()) {
    db.exec(readFileSync(path.join(migrationsDir, file), "utf-8"));
  }
  const violationDate = new Date("2026-05-23T00:00:00Z").getTime();
  const downloadedAt = new Date("2026-05-28T00:00:00Z").getTime();
  const officialPdfUrl =
    "https://www-ws.gov.taipei/Download.ashx?u=L2EucGRm&n=YS5wZGY%3D&icon=.pdf";
  const privateImportUrl =
    "https://www-ws.gov.taipei/example.pdf?signature=private-test";
  const source = db
    .prepare(
      "INSERT INTO sources (title, source_url, pdf_url, published_date, downloaded_at, parse_status, content_hash, publication_approved) VALUES (?, ?, ?, ?, ?, ?, ?, 1) RETURNING id",
    )
    .get(
      "公告",
      "https://dot.gov.taipei/",
      officialPdfUrl,
      violationDate,
      downloadedAt,
      "parsed",
      "a".repeat(64),
    );
  db.prepare(
    `
    INSERT INTO offender_records
      (source_id, sequence_no, name, violation_date, location_text, fact_text, violation_count, violation_types_json, parser_confidence, needs_review)
    VALUES (?, '1', '王小明', ?, '忠孝東路一段', '酒駕第2次', 2, '["酒駕"]', 1, 0)
    `,
  ).run(source.id, violationDate);
  db.prepare(
    "INSERT INTO geocoded_locations (location_text, normalized_query, lat, lng) VALUES (?, ?, ?, ?)",
  ).run("臺北市 忠孝東路一段", "臺北市 忠孝東路一段", 25.04, 121.55);
  db.prepare(
    `
    INSERT INTO offender_records
      (source_id, sequence_no, name, violation_date, location_text, fact_text, violation_count, violation_types_json, parser_confidence, needs_review)
    VALUES (?, '2', '李小美', ?, '南京東路三段', '拒測第3次以上', 3, '["拒測"]', 1, 0)
    `,
  ).run(source.id, violationDate);
  db.prepare(
    `
    INSERT INTO offender_records
      (source_id, sequence_no, name, violation_date, location_text, fact_text, violation_count, violation_types_json, parser_confidence, needs_review, is_hidden)
    VALUES (?, '5', '隱藏個案', ?, '信義路五段', '酒駕第4次', 4, '["酒駕"]', 1, 0, 1)
    `,
  ).run(source.id, violationDate);
  const secondSource = db
    .prepare(
      "INSERT INTO sources (title, source_url, pdf_url, published_date, downloaded_at, parse_status) VALUES (?, ?, ?, ?, ?, ?) RETURNING id",
    )
    .get(
      "同頁第二份公告",
      "https://dot.gov.taipei/",
      privateImportUrl,
      violationDate + 86400000,
      downloadedAt + 86400000,
      "parsed",
    );
  db.prepare(
    `
    INSERT INTO offender_records
      (source_id, sequence_no, name, violation_date, location_text, fact_text, violation_count, violation_types_json, parser_confidence, needs_review)
    VALUES (?, '3', '周小平', ?, '仁愛路一段', '酒駕第2次', 2, '["酒駕"]', 1, 0)
    `,
  ).run(secondSource.id, violationDate);
  db.prepare(
    `
    INSERT INTO offender_records
      (source_id, sequence_no, name, violation_date, location_text, fact_text, violation_count, violation_types_json, parser_confidence, needs_review)
    VALUES (?, '6', '格式待查', ?, '和平東路二段', '資料格式待查', NULL, 'not-json', 0.4, 1)
    `,
  ).run(secondSource.id, violationDate);
  const hiddenSource = db
    .prepare(
      "INSERT INTO sources (title, source_url, pdf_url, parse_status, is_hidden) VALUES (?, ?, ?, ?, 1) RETURNING id",
    )
    .get(
      "已移除公告",
      "https://example.test/removed",
      "https://example.test/removed.pdf",
      "parsed",
    );
  db.prepare(
    `
    INSERT INTO offender_records
      (source_id, sequence_no, name, violation_date, location_text, fact_text, violation_count, violation_types_json, parser_confidence, needs_review)
    VALUES (?, '4', '不應顯示', ?, '隱藏路段', '拒測第5次', 5, '["拒測"]', 1, 0)
    `,
  ).run(hiddenSource.id, violationDate);
  const emptyVisibleSource = db
    .prepare(
      "INSERT INTO sources (title, source_url, pdf_url, published_date, downloaded_at, parse_status) VALUES (?, ?, ?, ?, ?, ?) RETURNING id",
    )
    .get(
      "剛匯入但無資料列公告",
      "https://example.test/empty",
      "https://example.test/empty.pdf",
      violationDate + 172800000,
      downloadedAt + 172800000,
      "parsed",
    );
  db.close();

  const {
    getAdminSources,
    getExportRecords,
    getLocations,
    getRecords,
    getReviewItems,
    getStats,
    setRecordHidden,
    setSourceHidden,
  } = await import("../../.tmp-test/queries.js");
  const filtered = getRecords({
    violationCount: "2",
    type: "酒駕",
    location: "忠孝",
    dateFrom: "2026-05-01",
    dateTo: "2026-05-31",
    page: "1",
    pageSize: "10",
  });
  assert.equal(filtered.total, 1);
  assert.deepEqual(filtered.rows[0], {
    violation_count: 2,
    violation_types_json: '["酒駕"]',
    count: 1,
  });
  const capped = getRecords({ page: "-10", pageSize: "500" });
  assert.equal(capped.page, 1);
  assert.equal(capped.pageSize, 100);
  assert.equal(capped.total, 2);
  assert.ok(
    capped.rows.every(
      (row) =>
        Object.keys(row).sort().join(",") ===
        "count,violation_count,violation_types_json",
    ),
  );
  const invalidPagination = getRecords({
    page: "not-a-page",
    pageSize: "not-a-size",
  });
  assert.equal(invalidPagination.page, 1);
  assert.equal(invalidPagination.pageSize, 25);
  const secondPage = getRecords({ page: "2", pageSize: "1" });
  assert.equal(secondPage.total, 2);
  assert.equal(secondPage.rows.length, 1);
  assert.throws(() => getRecords({ violationCount: "invalid" }), SyntaxError);
  assert.throws(() => getRecords({ dateFrom: "2026-02-30" }), SyntaxError);
  assert.throws(
    () => getRecords({ dateFrom: "2026-06-01", dateTo: "2026-05-01" }),
    SyntaxError,
  );
  const stats = getStats();
  assert.equal(stats.totalRecords, 2);
  assert.equal(stats.announcements, 1);
  assert.equal(stats.needsReview, 1);
  assert.equal(stats.latestPublishedDate, violationDate);
  assert.equal(stats.latestDownloadedAt, downloadedAt);
  assert.deepEqual(
    stats.byType.sort((a, b) => a.type.localeCompare(b.type)),
    [
      { type: "拒測", count: 1 },
      { type: "酒駕", count: 1 },
    ].sort((a, b) => a.type.localeCompare(b.type)),
  );
  assert.deepEqual(getLocations(), []);
  const exportRows = getExportRecords({ type: "酒駕" });
  assert.deepEqual(exportRows, [
    { violation_count: 2, violation_types_json: '["酒駕"]', count: 1 },
  ]);
  const reviewItems = getReviewItems();
  assert.equal(reviewItems.length, 1);
  assert.equal(reviewItems[0].name, "格式待查");
  const adminSources = getAdminSources();
  assert.equal(adminSources.length, 4);
  assert.equal(
    adminSources.find((item) => item.id === secondSource.id).review_count,
    1,
  );
  assert.equal(
    adminSources.find((item) => item.id === secondSource.id).pdf_url,
    privateImportUrl,
  );
  assert.equal(
    adminSources.find((item) => item.id === emptyVisibleSource.id).record_count,
    0,
  );
  assert.equal(setRecordHidden(reviewItems[0].id, true), 1);
  assert.equal(getReviewItems().length, 0);
  assert.equal(setRecordHidden(reviewItems[0].id, false), 1);
  assert.equal(setSourceHidden(source.id, true), 1);
  assert.equal(getRecords({}).total, 0);
  assert.equal(setSourceHidden(source.id, false), 1);
  assert.equal(getRecords({}).total, 2);
  const updatedDb = new Database(dbPath);
  updatedDb
    .prepare("UPDATE sources SET pdf_url = ? WHERE id = ?")
    .run("file:///app/data/uploads/local.pdf", source.id);
  updatedDb.close();
  assert.equal(getRecords({ location: "忠孝" }).total, 0);
  assert.deepEqual(getExportRecords({ location: "忠孝" }), []);
  assert.equal(getRecords({ page: "9999999999999999999999" }).page, 1000000);
});
