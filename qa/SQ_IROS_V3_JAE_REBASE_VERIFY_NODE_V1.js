// RELEASE HOLD — candidate replacement of existing Verify decision report node ONLY.
// Existing workflow WH4oZxnaqUKPELmM; compare live version and prior approved patch first.
// GET Decision Report select must include id,generated_at,lead_id,meta_lead_id,score,priority,stage,engine_version,report_json,delivery_status.
// No workflow import, activation, write, contact, dispatch or release. Historical NO_CHANGE_EXISTING allowed only as HOLD without rewrite.
// Rebased on Owner export e6784b24-0601-4467-a6b1-1a0e7171c9a1; preserve original strict gates. Offline candidate, release HOLD.
function verifyDecisionReport(raw,expected) {
 const fail=code=>{throw new Error(code)};
 const ne=v=>typeof v==="string"&&v.trim().length>0;
 const obj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
 const uuid=v=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)&&v!=="00000000-0000-0000-0000-000000000000";
 if(!expected||expected.inbox_verified!==true||expected.source_scope_verified!==true||!["INSERT","NO_CHANGE_EXISTING"].includes(expected.operation)||!ne(expected.meta_lead_id)||!/^[0-9]+$/.test(expected.meta_lead_id)||!uuid(expected.lead_id))fail("SQ_INBOX_EVIDENCE_REQUIRED");
 const {body,statusCode}=raw??{};
 if(statusCode!==200||!Array.isArray(body)||body.length!==1)fail("SQ_DECISION_READBACK_FAILED");
 const row=body[0],r=row.report_json,sec=r?.sections,meta=r?.ap_metadata;
 if(row.meta_lead_id!==expected.meta_lead_id||row.lead_id!==expected.lead_id||!uuid(row.id)||!ne(row.generated_at)||!Number.isFinite(Date.parse(row.generated_at))||!Number.isInteger(row.score)||row.score<0||row.score>100||!ne(row.priority)||row.delivery_status!=="PENDING_REVIEW"||!obj(r)||r.meta_lead_id!==row.meta_lead_id||r.lead_id!==row.lead_id||r.product_code!=="FAMILY20JAN27"||r.score!==row.score||r.priority!==row.priority)fail("SQ_REPORT_IDENTITY_OR_STATE_MISMATCH");
 if(!obj(sec)||Object.keys(sec).length!==16||!"ABCDEFGHIJKLMNOP".split("").every(k=>obj(sec[k])&&ne(sec[k].judul))||sec.A.score!==row.score||sec.A.prioritas!==row.priority||!ne(r.recommended_message)||!ne(r.recommended_email?.subject)||!ne(r.recommended_email?.body)||r.recommended_email?.send_permitted!==false||r.recommended_email?.status!=="DRAFT_PENDING_HUMAN_REVIEW"||r.human_verification_required!==true||meta?.live_delivery_permitted!==false||meta?.production_e2e_verified!==false||meta?.renderer_version!=="V3.3-PRODUCTION-DRAFT.1"||meta?.review_status!=="PENDING_CS_REVIEW"||meta?.q7_status!=="NOT_PRESENT_IN_SOURCE"||sec.C.q7_status!=="NOT_PRESENT_IN_SOURCE"||sec.G.p0_terverifikasi!==false||sec.L.instruksi_dp_diizinkan!==false||sec.L.pembayaran_terverifikasi!==false||sec.L.booking_terkonfirmasi!==false)fail("SQ_AP_OR_DRAFT_SAFETY_READBACK_FAILED");
 const j=sec.J,ja=j["J.A"],jb=j["J.B"];
 if(ja?.status!=="DRAF_INTERNAL"||jb?.status!=="DRAF_INTERNAL"||ja.penerima!==null||jb.penerima!==null||!ne(ja.pesan)||!ne(jb.subjek)||!ne(jb.isi))fail("SQ_LEGACY_DRAFT_CONTRACT_FAILED");
 const base={...expected,report_id:row.id,generated_at:row.generated_at,decision_report_verified:true,score:row.score,priority:row.priority,stage:row.stage,engine_version:row.engine_version,ap_structure_verified:true,sections_A_to_P:16,ja_draft_present:true,jb_draft_present:true,ap_full_verified:false,tracker_written:false,crm_task_created:false,whatsapp_sent:false,email_sent:false,call_permitted:false,voice_note_sent:false,capi_sent:false,live_delivery_permitted:false,production_e2e_verified:false};
 const hasExtra=["J.C","J.D","J.E"].some(k=>Object.hasOwn(j,k));
 if(meta.jae_version===undefined&&!hasExtra&&meta.jae_execution_status===undefined){
   if(expected.operation!=="NO_CHANGE_EXISTING")fail("SQ_NEW_REPORT_JAE_VERSION_REQUIRED");
   return {...base,jae_structure_verified:false,jae_status:"HISTORICAL_HOLD_NO_REWRITE",scope:"Existing historical report read-back only; no migration or rewrite."};
 }
 if(meta.jae_version!=="V1.0-DRAFT-ONLY"||meta.jae_execution_status!=="HOLD")fail("SQ_JAE_VERSION_OR_GATE_INVALID");
 const jc=j["J.C"],jd=j["J.D"],je=j["J.E"];
 if(![ja,jb].every(x=>x.execution_status==="HOLD"&&x.send_permitted===false&&ne(x.reason))||!obj(jc)||!obj(jd)||!obj(je)||![jc,jd].every(x=>x.status==="HOLD"&&x.penerima===null&&x.send_permitted===false&&ne(x.reason))||jc.call_permitted!==false||typeof jc.candidate_for_manual_review!=="boolean"||!["opening","pertanyaan","durasi","closing","waktu_usulan_wib"].every(k=>ne(jc[k]))||!["pesan","durasi_detik","kondisi"].every(k=>ne(jd[k]))||je.status!=="DRAF_INTERNAL"||je.execution_status!=="HOLD"||je.send_permitted!==false||je.p0_verified!==false||!ne(je.reason)||!["objective","strategy","question","objection_handling","decision_building","micro_commitment","migration_target","required_evidence","nba_after_consultation"].every(k=>ne(je[k]))||!obj(je.bottleneck)||je.bottleneck.basis!=="FORM_ONLY"||!["K1","K2","K3"].every(k=>Object.hasOwn(je.bottleneck,k))||sec.N.checklist_version!=="V2.0"||!Array.isArray(sec.N.checklist)||sec.N.checklist.length!==10||sec.G.actual_priority_status!=="PENDING_CS_EVIDENCE"||sec.M.consultation_actual!==null||sec.M.decision_progress_actual!==null)fail("SQ_JAE_DRAFT_OR_EVIDENCE_GATE_FAILED");
 if(sec.K.realignment_review_required===true&&(sec.K.target_program_score_status!=="PENDING_OFFICIAL_PROGRAM_RULE_AND_EVIDENCE"||je.migration_target!=="PROGRAM_FIT_REVIEW"))fail("SQ_CROSS_PROGRAM_GATE_FAILED");
 return {...base,jae_structure_verified:true,jae_version:meta.jae_version,jae_status:"DRAFT_ONLY_EXECUTION_HOLD",scope:"Structural read-back only; existing CS approval and single tracker writer unchanged."};
}

const expected=$('Verify inbox exact ID').item.json;
return {json:verifyDecisionReport($json,expected)};
