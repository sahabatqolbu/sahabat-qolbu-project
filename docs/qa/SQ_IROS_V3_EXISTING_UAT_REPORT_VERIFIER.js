// SQ IROS V3 — candidate replacement for the EXISTING n8n node
// VERIFY REPORT A–P AND DRAFTS, workflow SQ_LEAD_AUTO_DISPATCH_V21_STAGING_UAT.
// No new workflow or deployment. No network, writes, or messages in this node.
// Keep the original workflow inactive until n8n credential and runtime checks pass.
// Offline test: persisted synthetic reports, reconstructed replay envelopes (not RPC executions).
function verifyReport(raw, expected) {
  const fail=()=>{throw new Error("SQ_UAT_INVALID_OR_MISMATCHED_REPORT")};
  const result=typeof raw==="string"?JSON.parse(raw):raw;
  const priorities={"FIT_READY":"P1-HOT","DATE_MISMATCH":"P2 — PROGRAM REALIGNMENT","MISSING_ANSWERS":"P3 — QUALIFY"};
  if(!expected||typeof expected.meta_lead_id!=="string"||!/^990021[0-9]{10}$/.test(expected.meta_lead_id)||!Object.hasOwn(priorities,expected.scenario))fail();
  if(!result||!["CREATED","RECOVERED","DUPLICATE_SKIPPED"].includes(result.outcome)||result.meta_lead_id!==expected.meta_lead_id||result.scenario!==expected.scenario)fail();
  const report=result.report, sections=report?.sections, letters="ABCDEFGHIJKLMNOP".split("");
  const nonempty=v=>typeof v==="string"&&v.trim().length>0;
  const draft=v=>v?.status==="DRAF_INTERNAL"&&v.penerima===null;
  if(!report||report.meta_lead_id!==expected.meta_lead_id||report.product_code!=="FAMILY20JAN27"||!nonempty(report.report_version)||report.review_status!=="PENDING_REVIEW"||report.live_delivery_permitted!==false||!sections||typeof sections!=="object"||Array.isArray(sections)||Object.keys(sections).length!==16||!letters.every(k=>nonempty(sections[k]?.judul)))fail();
  const a=sections.A,ja=sections.J?.["J.A"],jb=sections.J?.["J.B"];
  if(a.prioritas!==priorities[expected.scenario]||!Number.isInteger(a.score)||a.score<0||a.score>100||!draft(ja)||!nonempty(ja.pesan)||!draft(jb)||!nonempty(jb.subjek)||!nonempty(jb.isi)||typeof result.generated_at!=="string"||!Number.isFinite(Date.parse(result.generated_at)))fail();
  return {status:"PASS",outcome:result.outcome,scenario:result.scenario,synthetic_meta_lead_id:result.meta_lead_id,sections_count:16,whatsapp_draft:ja.status,email_draft:jb.status,live_delivery_permitted:false,generated_at:result.generated_at,report};
}

const items = $input.all();
if (items.length !== 1) throw new Error("SQ_UAT_EXPECTED_ONE_REPORT");
const expected = $("SQ UAT SAFETY GATE").first().json;
return [{ json: verifyReport(items[0].json, expected) }];
