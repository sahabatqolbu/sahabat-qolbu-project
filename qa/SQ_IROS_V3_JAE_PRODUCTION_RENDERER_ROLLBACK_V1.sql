-- RELEASE HOLD: authorized rollback only, after verifying deployed candidate hash. Original MD5 6e4c2d1805c20fb00bc3b6b95ce47805.
CREATE OR REPLACE FUNCTION sq_engine.render_ap_draft_v33(p_meta_id text, p_snapshot jsonb, p_received_at timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
DECLARE r jsonb; sections jsonb;
BEGIN
IF p_meta_id IS NULL OR p_received_at IS NULL OR jsonb_typeof(p_snapshot->'input') IS DISTINCT FROM 'object' OR NOT (p_snapshot->'input' ?& array['q1','q2','q3','q4','q5','q6']) THEN RAISE EXCEPTION 'SQ_AP_INPUT_INVALID'; END IF;
r:=sq_engine.sq_dispatch_render_review_v33(p_meta_id,p_snapshot,p_received_at,NULL,NULL);
sections:=r->'sections';
IF jsonb_typeof(sections) IS DISTINCT FROM 'object' OR NOT (sections ?& array['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P']) OR (SELECT count(*) FROM jsonb_object_keys(sections))<>16 OR sections#>>'{J,J.A,status}' IS DISTINCT FROM 'DRAF_INTERNAL' OR sections#>>'{J,J.B,status}' IS DISTINCT FROM 'DRAF_INTERNAL' OR sections#>'{J,J.A,penerima}' IS DISTINCT FROM 'null'::jsonb OR sections#>'{J,J.B,penerima}' IS DISTINCT FROM 'null'::jsonb OR sections#>>'{C,q7_status}' IS DISTINCT FROM 'NOT_PRESENT_IN_SOURCE' OR r->>'live_delivery_permitted' IS DISTINCT FROM 'false' OR sections#>>'{A,score}' IS DISTINCT FROM p_snapshot->>'score' OR sections#>>'{A,prioritas}' IS DISTINCT FROM p_snapshot->>'priority' THEN RAISE EXCEPTION 'SQ_AP_VALIDATION_FAILED'; END IF;
sections:=jsonb_set(sections,'{N,catatan}',to_jsonb('PIC existing tetap; cek riwayat komunikasi aktual dan Finance sebelum tindakan; draf historis bukan instruksi pengiriman'::text),true);
RETURN jsonb_build_object('sections',sections,'ap_metadata',jsonb_build_object('renderer_version','V3.3-PRODUCTION-DRAFT.1','source','EXISTING_PRODUCTION_FORM_SNAPSHOT','score_rule','PRESERVE_EXISTING_V1_SCORE_AND_PRIORITY','original_snapshot_md5',md5(p_snapshot::text),'review_status','PENDING_CS_REVIEW','q7_status','NOT_PRESENT_IN_SOURCE','conversation_history_status','NOT_CHECKED','live_delivery_permitted',false,'production_e2e_verified',false));
END;
$function$
;
