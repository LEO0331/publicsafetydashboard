import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  isPublicPdfUrl,
  validCoordinates,
  validTypes,
  normalizeLocation,
  isDigest,
} from "../../.tmp-test/publication.js";
const fixture = JSON.parse(
  readFileSync(
    new URL("../../contracts/publication-fixtures.json", import.meta.url),
    "utf8",
  ),
);
test("Python/Node publication fixture parity", () => {
  for (const [url, expected] of fixture.urls)
    assert.equal(isPublicPdfUrl(url), expected);
  for (const [lat, lng, expected] of fixture.coordinates)
    assert.equal(validCoordinates(lat, lng), expected);
  for (const [value, expected] of fixture.types)
    assert.equal(validTypes(value), expected);
  for (const [value, expected] of fixture.locations)
    assert.equal(normalizeLocation(value), expected);
  assert.ok(isDigest("a".repeat(64)));
  assert.ok(!isDigest("A".repeat(64)));
});
test("coordinate boundaries and hostile unknown types", () => {
  for (let lat = -92; lat <= 92; lat++)
    for (const lng of [-181, -180, 0, 180, 181]) {
      assert.equal(
        validCoordinates(lat, lng),
        Math.abs(lat) <= 90 && Math.abs(lng) <= 180,
      );
    }
  for (const value of [
    undefined,
    null,
    NaN,
    Infinity,
    {},
    [],
    true,
    12,
    "",
    "x".repeat(1000),
  ]) {
    assert.equal(validTypes(value), false);
  }
});
