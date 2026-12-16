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

import { createAdminSessions, IDLE_TIMEOUT, ABSOLUTE_TIMEOUT } from "../../src/server/admin-session.ts";
test("deterministic session lifecycle model and replay",()=>{
  const old=process.env.ADMIN_TOKEN;
  process.env.ADMIN_TOKEN="synthetic-test-token";
  try {
    fc.assert(fc.property(fc.array(fc.constantFrom("login","touch","idle","absolute","logout","rotate"),{maxLength:50}),commands=>{
      let now=0, issued=0, touched=0, active=false, id, token="synthetic-test-token";
      process.env.ADMIN_TOKEN=token;
      const sut=createAdminSessions(()=>now);
      for(const command of commands){
        if(command==="login"){const result=sut.login(token,id);assert.equal(result.status,200);id=result.identifier;active=true;issued=now;touched=now;}
        if(command==="idle")now+=IDLE_TIMEOUT;
        if(command==="absolute")now+=ABSOLUTE_TIMEOUT;
        if(command==="logout"){sut.logout(id);active=false;}
        if(command==="rotate"){token=token==="synthetic-test-token"?"rotated-synthetic-token":"synthetic-test-token";process.env.ADMIN_TOKEN=token;active=false;sut.configured();}
        const expected=active&&now<issued+ABSOLUTE_TIMEOUT&&now<touched+IDLE_TIMEOUT;
        const actual=sut.lookup(id,command==="touch");
        assert.equal(Boolean(actual),expected);
        if(!expected)active=false;
        else if(command==="touch")touched=now;
      }
    }),{seed:424242,numRuns:200});
  } finally { if(old===undefined)delete process.env.ADMIN_TOKEN;else process.env.ADMIN_TOKEN=old; }
});
