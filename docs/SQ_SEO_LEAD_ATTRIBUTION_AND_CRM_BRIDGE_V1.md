# SQ_SEO_LEAD_ATTRIBUTION_AND_CRM_BRIDGE_V1

Status: DRAFT / non-operational. No production database or messaging changes.
Date: 2026-12-05

## Verified code and schema inventory

- Public frontend `frontend/src/lib/dashboard-url.ts` links to dashboard /daftar-paket?paket=...&opsi=....
- `dashboard/src/app/daftar-paket/page.tsx` posts to /auth/register/paket.
- `backend/src/controllers/packageRegistrationController.js` commits a MySQL transaction creating a user and one or more jamaah_data rows. Existing accounts return 409 ALREADY_REGISTERED and notify admins. New registration already has email/notification side effects. Do not call the production endpoint for UAT.
- `backend/src/db/index.js` uses mysql2 + Drizzle; the website booking source of truth is not Supabase.
- `backend/src/db/schema.js`: prospect_jamaah.user_id unique; source_type GENERAL/AGENT/REFERRAL, source_slug, source_agent_id. Do not replace agent/referral attribution. jamaah_payments has proof_status UPLOADED/VERIFIED/REJECTED, verified_by, verified_at, family_payment_group_id, amount, jamaah_id.
- Existing Supabase production SQ_META_CAPI_PROD has meta_lead_inbox.meta_lead_id unique and validated, sq_lead_decision_reports with mandatory unique meta_lead_id and lead_id, domain_events.event_id unique, event_outbox.event_id unique and UAT gate. Never manufacture a Meta ID for a web lead or bypass outbox constraints.
- Staging sq-family-umrah-staging has sq_leads, sq_deals.lead_id and sq_payments.deal_id. This is not proof of a production MySQL bridge.
- Respect existing docs/PII_ACCESS_MATRIX.md and docs/PAYMENT_FLOW.md.

## Scope and implementation sequence

1. PR #3 handles browser intent only. It is not lead acceptance.
2. Website to dashboard: capture attribution candidate with consent; use bounded channel enums only; never pass raw referral URL, name, phone, email, ad click ID, token, or search text. Unknown and no-consent remain unattributed. Explicit paid evidence takes precedence over organic. UTM alone is a claim, not verified organic traffic.
3. Registration: persist attribution transactionally alongside authoritative MySQL registration receipt after server validation. Treat staff-assisted records separately, preserve existing agent/referral attribution, and never convert a 409 or failed request into a new lead. Family members are pax, not separate acquisition leads. A server-generated acquisition ID must be unique and immutable; reconcile repeat registration explicitly.
4. CRM: establish a source-neutral canonical ID mapping to existing decision engine and tracker, test A–P plus J.A/J.B read-back. Existing Meta path must remain unchanged. No automatic WhatsApp/email or PIC reassignment. Use an adapter only after engine's actual callable interface and permissions are verified. Test duplicate and outbox retry behavior in isolated staging.
5. Finance: authoritative jamaah_payments VERIFIED + verifier and timestamp, approved program-specific DP rules and allocation by jamaah/family group. Upload is not DP. Do not count group amount for every member; do not equate deposit, booked value, and recognized revenue. Payment reversals/rejections and refunds must be reconciled; never mutate payments from analytics.
6. Reporting: join acquisition ID to CRM and verified finance records internally. Report consented acquisition separately from unknown, test/bot and staff-assisted traffic. No CRM identifiers or payment proofs sent to GA4. Keep qualification, DP and revenue in internal reporting unless a separate privacy-approved aggregate measurement design is implemented. No advertising audience export. No GA4 tag on authenticated dashboard or data-link URLs.
7. Acceptance: source handoff/expiry/withdrawal; real route fixtures; successful registration vs duplicate/failed/staff path; authoritative receipt/outbox atomicity; retry/idempotency; Meta regression; A–P report; PIC preserved; Finance proof and DP threshold; family allocations/refund reconciliation; KPI read-back. All with isolated staging or mocks, no real customer side effects.

## Internal contract

The pure helper in backend/src/utils/seoConversionContract.js is a preparatory contract, not an active integration. It normalizes candidate channel labels and verifies minimum payment evidence shape. It is not proof of source or payment authorization. The caller must obtain receipt and verifier metadata from authoritative server-side records, not browser input. No export or DB write is performed by the helper.

## Release gates

PR #3 must pass real-tag custom event interception before release. This bridge branch must not be merged as a functioning integration until the MySQL staging schema/migration, transactional hooks, authenticated adapter and finance reconciliation have been tested. Production MySQL access and n8n/Qontak execution are not established by this audit. Keep production unchanged until these gates pass.