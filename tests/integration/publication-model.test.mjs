import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import Database from "better-sqlite3";
test("exhaustive independent publication oracle agrees with public projections", async () => {
  const filename = path.join(
    mkdtempSync(path.join(tmpdir(), "psd-model-")),
    "model.db",
  );
  process.env.SQLITE_PATH = filename;
  const db = new Database(filename);
  for (const migration of readdirSync("drizzle/migrations")
    .filter((p) => p.endsWith(".sql"))
    .sort())
    db.exec(readFileSync("drizzle/migrations/" + migration, "utf8"));
  let eligible = 0;
  for (let bits = 0; bits < 128; bits++) {
    const [
      approved,
      sourceHidden,
      recordHidden,
      review,
      parsed,
      valid,
      retired,
    ] = Array.from({ length: 7 }, (_, i) => Boolean(bits & (1 << i)));
    const digest = createHash("sha256").update(String(bits)).digest("hex");
    const url = valid
      ? `https://dot.gov.taipei/synthetic-${bits}.pdf`
      : `local-pdf:${digest}`;
    const id = db
      .prepare(
        "INSERT INTO sources(title,source_url,pdf_url,content_hash,parse_status,is_hidden,publication_approved) VALUES (?,?,?,?,?,?,?) RETURNING id",
      )
      .get(
        "Synthetic",
        "https://dot.gov.taipei/",
        url,
        digest,
        parsed ? "parsed" : "discovered",
        Number(sourceHidden),
        Number(approved),
      ).id;
    db.prepare(
      "INSERT INTO offender_records(source_id,name,location_text,violation_count,violation_types_json,parser_confidence,needs_review,is_hidden) VALUES (?,?,?,?,?,?,?,?)",
    ).run(
      id,
      "SYNTHETIC-PRIVATE",
      "Synthetic Road",
      2,
      '["酒駕"]',
      1,
      Number(review),
      Number(recordHidden),
    );
    if (retired)
      db.prepare("INSERT INTO publication_tombstones VALUES ('digest',?)").run(
        digest,
      );
    if (
      approved &&
      !sourceHidden &&
      !recordHidden &&
      !review &&
      parsed &&
      valid &&
      !retired
    )
      eligible++;
  }
  db.close();
  const { getStats, getRecords, getExportRecords, getLocations } = await import(
    "../../.tmp-test/queries.js"
  );
  assert.equal(eligible, 1);
  assert.equal(getStats().totalRecords, eligible);
  assert.deepEqual(getRecords({}).rows, [
    { violation_count: 2, violation_types_json: '["酒駕"]', count: eligible },
  ]);
  assert.deepEqual(getExportRecords({}), getRecords({}).rows);
  assert.deepEqual(getLocations(), []);
  assert.ok(!JSON.stringify(getRecords({})).includes("SYNTHETIC-PRIVATE"));
});
