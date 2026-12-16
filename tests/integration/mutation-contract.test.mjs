import test from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { validCoordinates, validTypes, isDigest, isPublicPdfUrl, normalizeLocation } from "../../src/server/publication.ts";
test("refinements reject arbitrary malformed values and coordinate overflow",()=>{
  fc.assert(fc.property(fc.double({noNaN:true}),fc.double({noNaN:true}),(lat,lng)=>{
    assert.equal(validCoordinates(lat,lng),Number.isFinite(lat)&&Number.isFinite(lng)&&lat>=-90&&lat<=90&&lng>=-180&&lng<=180);
  }),{seed:424242,numRuns:500});
  for(const value of [null,undefined,true,NaN,Infinity,{},[],12,"","[]","not-json",'["酒駕","酒駕"]','["other"]']) assert.equal(validTypes(value),false);
  assert.ok(validTypes('["酒駕","無照"]'));
  assert.ok(isDigest("a".repeat(64)));assert.ok(!isDigest("A".repeat(64)));assert.ok(!isDigest(null));
  assert.equal(normalizeLocation("  synthetic   road "),"臺北市 synthetic road");
  assert.ok(isPublicPdfUrl("https://dot.gov.taipei/synthetic.pdf"));
  assert.ok(!isPublicPdfUrl("https://dot.gov.taipei/synthetic.pdf?private=1"));
});
