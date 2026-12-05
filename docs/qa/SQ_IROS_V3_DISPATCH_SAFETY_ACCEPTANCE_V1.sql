-- SQ_IROS_V3_DISPATCH_SAFETY_ACCEPTANCE_V1
-- Production READ-ONLY diagnostic for the existing V2.1 UAT gate.
-- Run with authorized database read access. No payloads, PII, outbox writes or delivery.
-- Not a migration, scheduler, dispatch worker, or proof of end-to-end Qontak delivery.
WITH gate_results AS (
  SELECT d.destination, public.sq_dispatch_gate_v21(i.id,d.destination) AS result
  FROM public.meta_lead_inbox i
  CROSS JOIN (VALUES ('qontak_whatsapp'), ('gmail_email')) d(destination)
), channel_checks AS (
  SELECT destination, count(*) AS checked,
    count(*) FILTER (WHERE result->>'decision' = 'HOLD'
      AND result->>'live_delivery_permitted' = 'false') AS held,
    count(*) FILTER (WHERE result->>'decision' IS DISTINCT FROM 'HOLD'
      OR result->>'live_delivery_permitted' IS DISTINCT FROM 'false') AS unexpected
  FROM gate_results GROUP BY destination
), negative_checks AS (
  SELECT public.sq_dispatch_gate_v21('00000000-0000-0000-0000-000000000000'::uuid,'qontak_whatsapp') AS missing_lead,
    public.sq_dispatch_gate_v21('00000000-0000-0000-0000-000000000000'::uuid,'unsupported_channel') AS unsupported
)
SELECT (SELECT count(*) FROM public.meta_lead_inbox) AS inbox_count,
  (SELECT jsonb_agg(to_jsonb(c) ORDER BY destination) FROM channel_checks c) AS channels,
  (SELECT coalesce(sum(unexpected),0) FROM channel_checks) AS unexpected_results,
  (SELECT count(*) = 2 AND coalesce(bool_and(checked > 0 AND checked = held AND unexpected = 0),false) FROM channel_checks) AS nonempty_channel_hold_check,
  missing_lead->>'decision' = 'HOLD' AND missing_lead->>'live_delivery_permitted' = 'false'
    AND (missing_lead->'reason_codes') ? 'LEAD_NOT_FOUND' AS missing_lead_check,
  unsupported->>'decision' = 'HOLD' AND unsupported->>'live_delivery_permitted' = 'false'
    AND (unsupported->'reason_codes') ? 'UNSUPPORTED_DESTINATION' AS unsupported_channel_check,
  (SELECT count(*) FROM public.event_outbox) AS outbox_count
FROM negative_checks;
