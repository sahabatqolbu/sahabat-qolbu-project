-- RELEASE HOLD. Candidate only; do not deploy until consumer UAT, release gate and rollback review.
-- Original wrapper MD5 6e4c2d1805c20fb00bc3b6b95ce47805. No trigger, grant, table, or report changes.
DO $preflight$ BEGIN IF md5(pg_get_functiondef('sq_engine.render_ap_draft_v33(text,jsonb,timestamptz)'::regprocedure)) IS DISTINCT FROM '6e4c2d1805c20fb00bc3b6b95ce47805' THEN RAISE EXCEPTION 'SQ_RENDERER_VERSION_CONFLICT'; END IF; END $preflight$;
CREATE OR REPLACE FUNCTION sq_engine.render_ap_draft_v33(p_meta_id text, p_snapshot jsonb, p_received_at timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
DECLARE r jsonb; sections jsonb; q1 text; q2 text; q6 text; pr text; phase text; question text; goal text; call_candidate boolean; cross_program boolean; call_reason text; migration_target text;
BEGIN
IF p_meta_id IS NULL OR p_received_at IS NULL OR jsonb_typeof(p_snapshot->'input') IS DISTINCT FROM 'object' OR NOT (p_snapshot->'input' ?& array['q1','q2','q3','q4','q5','q6']) THEN RAISE EXCEPTION 'SQ_AP_INPUT_INVALID'; END IF;
r:=sq_engine.sq_dispatch_render_review_v33(p_meta_id,p_snapshot,p_received_at,NULL,NULL);
sections:=r->'sections';
IF jsonb_typeof(sections) IS DISTINCT FROM 'object' OR NOT (sections ?& array['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P']) OR (SELECT count(*) FROM jsonb_object_keys(sections))<>16 OR sections#>>'{J,J.A,status}' IS DISTINCT FROM 'DRAF_INTERNAL' OR sections#>>'{J,J.B,status}' IS DISTINCT FROM 'DRAF_INTERNAL' OR sections#>'{J,J.A,penerima}' IS DISTINCT FROM 'null'::jsonb OR sections#>'{J,J.B,penerima}' IS DISTINCT FROM 'null'::jsonb OR sections#>>'{C,q7_status}' IS DISTINCT FROM 'NOT_PRESENT_IN_SOURCE' OR r->>'live_delivery_permitted' IS DISTINCT FROM 'false' OR sections#>>'{A,score}' IS DISTINCT FROM p_snapshot->>'score' OR sections#>>'{A,prioritas}' IS DISTINCT FROM p_snapshot->>'priority' THEN RAISE EXCEPTION 'SQ_AP_VALIDATION_FAILED'; END IF;
-- Additive draft-only extension; form data is not consent, valid contact, history, assignment or approval.
q1:=coalesce(p_snapshot#>>'{input,q1}','');
q2:=coalesce(p_snapshot#>>'{input,q2}','');
q6:=coalesce(p_snapshot#>>'{input,q6}','');
pr:=coalesce(p_snapshot->>'priority','');
cross_program:=q1 IN ('cari_paket_ramadhan','cari_tanggal_lain') OR q1 LIKE 'cari_%' OR coalesce(p_snapshot->>'product_code','FAMILY20JAN27')<>'FAMILY20JAN27';
phase:=CASE left(pr,2) WHEN 'P3' THEN 'DISCOVERY' WHEN 'P2' THEN 'SOLUTION' WHEN 'P1' THEN 'DECISION' WHEN 'P0' THEN 'COMMITMENT_REVIEW' ELSE 'QUALIFICATION_REVIEW' END;
IF cross_program THEN phase:='PROGRAM_REALIGNMENT'; END IF;
IF cross_program OR coalesce(p_snapshot->>'k1','') LIKE 'MISMATCH%' OR q1='' THEN
 question:='Periode keberangkatan mana yang paling sesuai dengan rencana Bapak/Ibu?'; goal:='Konfirmasi periode yang diinginkan tanpa penawaran yang belum disetujui.';
ELSIF q6 ILIKE '%hotel%' OR q6 ILIKE '%fasilitas%' THEN
 question:='Apa yang lebih ingin dipastikan, akses hotel atau fasilitas kamar?'; goal:='Konfirmasi preferensi hotel dan fasilitas.';
ELSIF q6 ILIKE '%harga%' OR q6 ILIKE '%kamar%' THEN
 question:='Pilihan kamar seperti apa yang dibutuhkan untuk rencana jamaah?'; goal:='Konfirmasi kebutuhan kamar sebelum quotation.';
ELSIF q6 ILIKE '%ibadah%' OR q6 ILIKE '%program%' THEN
 question:='Bagian perjalanan atau pendampingan ibadah mana yang ingin dibahas lebih dahulu?'; goal:='Konfirmasi kebutuhan itinerary atau pendampingan ibadah.';
ELSIF q6 ILIKE '%jadwal%' OR q6 ILIKE '%penerbangan%' THEN
 question:='Jadwal atau penerbangan mana yang ingin dibahas lebih dahulu?'; goal:='Konfirmasi kebutuhan jadwal atau penerbangan.';
ELSIF q6 ILIKE '%legalitas%' OR q6 ILIKE '%keamanan%' THEN
 question:='Informasi legalitas atau pendampingan mana yang ingin dipastikan lebih dahulu?'; goal:='Konfirmasi informasi kepercayaan yang dibutuhkan.';
ELSE
 question:='Informasi apa yang masih dibutuhkan sebelum menentukan pilihan program?'; goal:='Konfirmasi satu kebutuhan atau hambatan keputusan.';
END IF;
call_candidate:=left(pr,2) IN ('P0','P1');
IF left(pr,2) IN ('P2','P3') THEN
 IF q2='5_orang_atau_lebih' THEN call_candidate:=true;
 ELSIF q2 ~ '^[0-9]{1,3},to_jsonb('PIC existing tetap; cek riwayat komunikasi aktual dan Finance sebelum tindakan; draf historis bukan instruksi pengiriman'::text),true);
RETURN jsonb_build_object('sections',sections,'ap_metadata',jsonb_build_object('renderer_version','V3.3-PRODUCTION-DRAFT.1','jae_version','V1.0-DRAFT-ONLY','jae_execution_status','HOLD','source','EXISTING_PRODUCTION_FORM_SNAPSHOT','score_rule','PRESERVE_EXISTING_V1_SCORE_AND_PRIORITY','original_snapshot_md5',md5(p_snapshot::text),'review_status','PENDING_CS_REVIEW','q7_status','NOT_PRESENT_IN_SOURCE','conversation_history_status','NOT_CHECKED','live_delivery_permitted',false,'production_e2e_verified',false));
END;
$function$
 THEN call_candidate:=q2::int>=5;
 END IF;
END IF;
call_reason:=CASE WHEN NOT call_candidate THEN 'PRIORITY_OR_VALUE_REVIEW' ELSE 'CONTACT_CONSENT_HISTORY_OWNER_AND_APPROVAL_UNVERIFIED' END;
migration_target:=CASE left(pr,2) WHEN 'P3' THEN 'P2_REVIEW' WHEN 'P2' THEN 'P1_REVIEW' WHEN 'P1' THEN 'P0_REVIEW_ONLY' ELSE 'EVIDENCE_REVIEW' END;
IF cross_program THEN migration_target:='PROGRAM_FIT_REVIEW'; END IF;
sections:=jsonb_set(sections,'{J,J.A}',(sections#>'{J,J.A}')||jsonb_build_object('execution_status','HOLD','reason','CONTACT_CONSENT_HISTORY_OWNER_AND_APPROVAL_UNVERIFIED','send_permitted',false),true);
sections:=jsonb_set(sections,'{J,J.B}',(sections#>'{J,J.B}')||jsonb_build_object('execution_status','HOLD','reason','RECIPIENT_CONSENT_HISTORY_OWNER_AND_APPROVAL_UNVERIFIED','send_permitted',false),true);
sections:=jsonb_set(sections,'{J}',(sections->'J')||jsonb_build_object(
'J.C',jsonb_build_object('kanal','Telepon','status','HOLD','reason',call_reason,'candidate_for_manual_review',call_candidate,'penerima',null,'send_permitted',false,'call_permitted',false,'waktu_usulan_wib','Menit 5–15 sejak lead dibuat jika masih relevan, dalam jam layanan dan semua izin terverifikasi; CS menetapkan waktu aktual.','opening','Assalamu’alaikum, Bapak/Ibu. Saya dari Sahabat Qolbu Travel. Apakah sekarang berkenan berbicara sebentar tentang rencana umroh?','pertanyaan',question,'durasi','2–5 menit setelah izin','closing','Terima kasih. Sepakati langkah berikutnya sesuai kebutuhan dan izin Bapak/Ibu.'),
'J.D',jsonb_build_object('kanal','Voice Note','status','HOLD','reason',call_reason,'penerima',null,'send_permitted',false,'durasi_detik','15–25','kondisi','Hanya setelah histori, izin dan relevansi terverifikasi; tidak menyatakan telepon sudah dilakukan.','pesan','Assalamu’alaikum, Bapak/Ibu. Kami dari Sahabat Qolbu Travel siap membantu rencana umroh Bapak/Ibu. '||question||' Terima kasih.'),
'J.E',jsonb_build_object('status','DRAF_INTERNAL','execution_status','HOLD','reason','CURRENT_CONSULTATION_EVIDENCE_UNVERIFIED','objective',goal,'bottleneck',jsonb_build_object('K1',p_snapshot->'k1','K2',p_snapshot->'k2','K3',p_snapshot->'k3','basis','FORM_ONLY'),'strategy',phase,'question',question,'objection_handling','Dengarkan keberatan, cek fakta dan tawarkan pilihan terverifikasi tanpa tekanan.','decision_building','Bantu satu keputusan sukarela pada K1, K2 atau K3; periksa histori dan jangan ulang jawaban.','micro_commitment',goal,'migration_target',migration_target,'required_evidence','Exact ID, waktu/channel, jawaban aktual, K1–K3 sebelum/sesudah, consent, PIC existing, evidence reference; seluruh gate P0.','nba_after_consultation','Re-analysis hanya setelah bukti baru; pertahankan prioritas sampai gate terpenuhi.','p0_verified',false,'send_permitted',false)),true);
sections:=jsonb_set(sections,'{G}',(sections->'G')||jsonb_build_object('judul','Evidence-Based Priority Migration','prioritas_form_historis',p_snapshot->'priority','actual_priority_status','PENDING_CS_EVIDENCE','target_review',migration_target,'p0_terverifikasi',false,'migration_gate','Program/date/room, approved price and availability, decision consent, explicit booking intent, current DP commitment; jump/down only on evidence; outbound activity is not migration.'),true);
sections:=jsonb_set(sections,'{A}',(sections->'A')||jsonb_build_object('qualification_basis','EXISTING_FORM_ONLY','contact_consent_history_status','NOT_CHECKED','pic_status','VERIFY_EXISTING_PIC'),true);
sections:=jsonb_set(sections,'{K}',(sections->'K')||jsonb_build_object('realignment_review_required',cross_program,'target_program_score_status',CASE WHEN cross_program THEN 'PENDING_OFFICIAL_PROGRAM_RULE_AND_EVIDENCE' ELSE 'SOURCE_FORM_SCORE_ONLY' END),true);
sections:=jsonb_set(sections,'{M}',(sections->'M')||jsonb_build_object('jae_documentation','DRAFT_ONLY','consultation_actual',null,'decision_progress_actual',null),true);
sections:=jsonb_set(sections,'{N}',(sections->'N')||jsonb_build_object('checklist_version','V2.0','checklist',jsonb_build_array('Histori dan validitas kontak','K1–K3 dan Q1–Q7','NBA','Review J.A–J.E','WA applicable','Email applicable','Call applicable','VN applicable','Evidence konsultasi dan re-analysis','Tracker actual read-back')),true);
sections:=jsonb_set(sections,'{O}',(sections->'O')||jsonb_build_object('kelengkapan_laporan_target','16 bagian; J.A–J.E draft/HOLD','call_connect_rate',null,'vn_response_rate',null,'consultation_rate',null,'decision_progress_rate',null,'migration_rate',null,'consultation_to_dp_rate',null,'time_to_dp',null,'cpdp',null),true);
IF (SELECT count(*) FROM jsonb_object_keys(sections))<>16 OR NOT ((sections->'J') ?& array['J.A','J.B','J.C','J.D','J.E']) OR sections#>>'{J,J.A,status}' IS DISTINCT FROM 'DRAF_INTERNAL' OR sections#>>'{J,J.B,status}' IS DISTINCT FROM 'DRAF_INTERNAL' OR sections#>>'{G,p0_terverifikasi}' IS DISTINCT FROM 'false' THEN RAISE EXCEPTION 'SQ_JAE_COMPATIBILITY_FAILED'; END IF;
sections:=jsonb_set(sections,'{N,catatan}',to_jsonb('PIC existing tetap; cek riwayat komunikasi aktual dan Finance sebelum tindakan; draf historis bukan instruksi pengiriman'::text),true);
RETURN jsonb_build_object('sections',sections,'ap_metadata',jsonb_build_object('renderer_version','V3.3-PRODUCTION-DRAFT.1','source','EXISTING_PRODUCTION_FORM_SNAPSHOT','score_rule','PRESERVE_EXISTING_V1_SCORE_AND_PRIORITY','original_snapshot_md5',md5(p_snapshot::text),'review_status','PENDING_CS_REVIEW','q7_status','NOT_PRESENT_IN_SOURCE','conversation_history_status','NOT_CHECKED','live_delivery_permitted',false,'production_e2e_verified',false));
END;
$function$
;
