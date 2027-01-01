import test from "node:test";
import assert from "node:assert/strict";
import { normalizeAcquisitionCandidate, registrationEventKey, hasVerifiedPaymentEvidence } from "../utils/seoConversionContract.js";
test("organic is an unverified candidate only; no consent and staff paths excluded", () => {
  assert.deepEqual(normalizeAcquisitionCandidate("google_organic_candidate",true,false),{channel:"google_organic_candidate",evidence:"unverified_candidate"});
  assert.equal(normalizeAcquisitionCandidate("google_organic_candidate",false,false).channel,"unknown");
  assert.equal(normalizeAcquisitionCandidate("google_organic_candidate",true,true).evidence,"staff_assisted");
  assert.equal(normalizeAcquisitionCandidate("arbitrary@example.invalid",true,false).channel,"unknown");
});
test("registration identity deterministic and does not accept failed or duplicate receipts", () => {
  const receipt={userId:42,committed:true,newlyCreated:true,staffAssisted:false};
  assert.equal(registrationEventKey(receipt),"sq_web_registration:42");
  assert.equal(registrationEventKey(receipt),registrationEventKey({...receipt}));
  for(const change of [{newlyCreated:false},{committed:false},{staffAssisted:true},{staffAssisted:undefined},{userId:0},{userId:"42"}])
    assert.equal(registrationEventKey({...receipt,...change}),null);
});
test("minimum verified payment evidence; not a DP decision", () => {
  const row={id:1,proofStatus:"VERIFIED",verifiedBy:7,verifiedAt:new Date("2026-12-05T00:00:00Z"),amount:"3000000.00"};
  assert.equal(hasVerifiedPaymentEvidence(row),true);
  for(const change of [{proofStatus:"UPLOADED"},{proofStatus:"REJECTED"},{verifiedBy:null},{verifiedAt:null},{amount:"0.00"},{amount:"-1"},{amount:"1e6"}])
    assert.equal(hasVerifiedPaymentEvidence({...row,...change}),false);
});
