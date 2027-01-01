-- READ-ONLY contract preflight, not a migration or full A-P completion.
-- Reuse production engine output; preserve scores, source IDs and original report.
-- Do not expose PII or raw draft content in result, do not dispatch or persist.
WITH source AS (
 SELECT i.id AS lead_id, i.meta_lead_id, r.report_json AS j
 FROM public.meta_lead_inbox i
 JOIN public.sq_lead_decision_reports r ON r.lead_id=i.id AND r.meta_lead_id=i.meta_lead_id
), projection AS (
 SELECT lead_id,meta_lead_id,j,
 jsonb_build_object(
  'meta_lead_id',meta_lead_id,'lead_id',lead_id,'product_code',j->'product_code',
  'report_version','V2.1-PRODUCTION-AP-PREFLIGHT.1','review_status','PENDING_REVIEW',
  'scope','FORM_ONLY_NOT_OPERATIONAL_HISTORY','live_delivery_permitted',false,
  'sections',jsonb_build_object(
   'A',jsonb_build_object('judul','Ringkasan Lead Intelligence','score',j->'score','prioritas',j->'priority','nilai_lead',j->'value'),
   'B',jsonb_build_object('judul','Lead Qualification Gate','k1',j->'k1','k2',j->'k2','k3',j->'k3','status','PERLU_VERIFIKASI_CS'),
   'C',jsonb_build_object('judul','Input Q1-Q7','jawaban',j->'input','Q7',null,'q7_status','NOT_PRESENT_IN_SOURCE'),
   'D',jsonb_build_object('judul','SQ AI Lead Decision Engine','stage',j->'stage','nba',j->'nba','konsultasi',j->'consultation','owner_role_only',j->'owner','asset_trigger',j->'asset_trigger','asset_recommendation',j->'asset_to_send','asset_validity','CHECK','asset_timing',j->'asset_send_timing','post_asset_question',j->'post_asset_question','closing_sop',j->'closing_sop','registration_url_reference_only',j->'registration_url'),
   'E',jsonb_build_object('judul','Diagnosis strategis','bottleneck',j->'bottleneck','status','FORM_ONLY_REANALYZE_LATEST_RESPONSE'),
   'F',jsonb_build_object('judul','Potential Revenue Intelligence','nilai_lead',j->'value','harga_terverifikasi_idr',null,'estimasi_revenue_idr',null,'status','HOLD_PRODUCT_FINANCE_APPROVAL'),
   'G',jsonb_build_object('judul','Priority Migration Strategy','form_priority',j->'priority','p0_terverifikasi',false,'action','Verify current program, decision, room, approved price, seat and explicit booking/DP intent'),
   'H',jsonb_build_object('judul','KPI Conversion','status','RECONCILE_TRACKER','dp_terverifikasi',null,'booking_terkonfirmasi',null),
   'I',jsonb_build_object('judul','SQ SLA Early Warning','target_response_minutes',5,'engine_sla_minutes',j->'sla_minutes','status','NO_ACTUAL_RESPONSE_TIMESTAMP'),
   'J',jsonb_build_object('judul','Recommended Message and Decision Matrix','J.A',jsonb_build_object('status','DRAF_INTERNAL','penerima',null,'pesan',j->'recommended_message','send_permitted',false,'requires_latest_history_and_asset_validation',true),'J.B',jsonb_build_object('status','DRAF_INTERNAL','penerima',null,'subjek',j->'recommended_email'->'subject','isi',j->'recommended_email'->'body','send_permitted',false,'requires_latest_history_and_asset_validation',true),'matrix','Check latest communication, consent, asset and human approval; never send from projection'),
   'K',jsonb_build_object('judul','Cross-Program Conversion Intelligence','status','REVIEW_CURRENT_PROGRAM','alternative_approved',null),
   'L',jsonb_build_object('judul','Booking & Payment Control','seat_terverifikasi',null,'harga_disetujui',false,'instruksi_dp_diizinkan',false,'pembayaran_terverifikasi',false,'booking_terkonfirmasi',false),
   'M',jsonb_build_object('judul','Lead Conversion KPI Dashboard','status','RECONCILE_EXISTING_TRACKER'),
   'N',jsonb_build_object('judul','Mandatory CS Action & Deadline Board','owner_role_only',j->'owner','official_pic',null,'deadline',null,'action','Use existing official PIC and verified deadline from tracker'),
   'O',jsonb_build_object('judul','KPI Standar SQ AI Lead Decision Engine','status','NOT_OPERATIONAL_KPI','target_response_minutes',5),
   'P',jsonb_build_object('judul','Kesimpulan strategis Owner SQ','keputusan','TAHAN_DISPATCH','next_action',j->'nba')
  )
 ) AS envelope
 FROM source
), checks AS (
 SELECT lead_id,meta_lead_id,
  ((envelope->'sections'->'A'->'score') IS NOT DISTINCT FROM (j->'score') AND (envelope->'sections'->'A'->'prioritas') IS NOT DISTINCT FROM (j->'priority') AND envelope->>'meta_lead_id'=meta_lead_id AND envelope->>'lead_id'=lead_id::text) AS preserves_identity_score,
  (select count(*) from jsonb_object_keys(envelope->'sections'))=16 AND NOT EXISTS (SELECT 1 FROM generate_series(65,80) c WHERE nullif(envelope->'sections'->chr(c)->>'judul','') IS NULL) AS complete_structure,
  (envelope->'sections'->'C'->'jawaban') IS NOT DISTINCT FROM (j->'input') AND envelope->'sections'->'C'->>'q7_status'='NOT_PRESENT_IN_SOURCE' AND envelope->'sections'->'C'->'Q7'='null'::jsonb AS preserves_answers,
  coalesce(envelope->'sections'->'J'->'J.A'->>'pesan','')<>'' AND coalesce(envelope->'sections'->'J'->'J.B'->>'subjek','')<>'' AND coalesce(envelope->'sections'->'J'->'J.B'->>'isi','')<>'' AS drafts_nonempty,
  envelope->'sections'->'J'->'J.A'->'penerima'='null'::jsonb AND envelope->'sections'->'J'->'J.B'->'penerima'='null'::jsonb AND envelope->'sections'->'J'->'J.A'->>'status'='DRAF_INTERNAL' AND envelope->'sections'->'J'->'J.B'->>'status'='DRAF_INTERNAL' AND envelope->'sections'->'J'->'J.A'->'send_permitted'='false'::jsonb AND envelope->'sections'->'J'->'J.B'->'send_permitted'='false'::jsonb AND envelope->'live_delivery_permitted'='false'::jsonb AND envelope->'sections'->'P'->>'keputusan'='TAHAN_DISPATCH' AND envelope->'sections'->'G'->'p0_terverifikasi'='false'::jsonb AND envelope->'sections'->'L'->'harga_disetujui'='false'::jsonb AND envelope->'sections'->'L'->'seat_terverifikasi'='null'::jsonb AND envelope->'sections'->'L'->'instruksi_dp_diizinkan'='false'::jsonb AND envelope->'sections'->'L'->'pembayaran_terverifikasi'='false'::jsonb AND envelope->'sections'->'L'->'booking_terkonfirmasi'='false'::jsonb AND envelope->'sections'->'N'->'official_pic'='null'::jsonb AS fail_closed
 FROM projection
)
SELECT count(*) AS matched, count(DISTINCT meta_lead_id) AS unique_ids,
 count(*) FILTER(WHERE preserves_identity_score IS TRUE) AS identity_score_pass,
 count(*) FILTER(WHERE complete_structure IS TRUE) AS structural_ap_pass,
 count(*) FILTER(WHERE preserves_answers IS TRUE) AS answers_pass,
 count(*) FILTER(WHERE drafts_nonempty IS TRUE) AS draft_nonempty_pass,
 count(*) FILTER(WHERE fail_closed IS TRUE) AS safety_pass,
 count(*) FILTER(WHERE (preserves_identity_score AND complete_structure AND preserves_answers AND drafts_nonempty AND fail_closed) IS NOT TRUE) AS failures
FROM checks;
