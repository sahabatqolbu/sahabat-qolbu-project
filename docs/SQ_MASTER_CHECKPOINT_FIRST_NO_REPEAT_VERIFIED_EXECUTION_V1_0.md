# SQ MASTER CHECKPOINT FIRST — NO REPEAT & VERIFIED EXECUTION V1.0

**Technical ID:** `SQ_MASTER_CHECKPOINT_FIRST_NO_REPEAT_VERIFIED_EXECUTION_V1_0`  
**Ruang lingkup:** seluruh pekerjaan operasional dan teknis SQ Travel, lintas chat, owner/PIC, tool, sumber data, dan proyek.  
**Instruksi Owner:** 14 Desember 2026.  
**Status:** standar operasional yang diminta Owner; penerapan tetap tunduk pada bukti terkini, izin alat, dan seluruh Safety/Approval Gate existing.

> **CHECKPOINT FIRST — NO REPEAT harus dibuktikan melalui tindakan dan hasil, bukan sekadar terus dituliskan.**

## Posisi dan prioritas
Cantolan ini adalah **protokol cara kerja lintas-sistem**, bukan produk, tracker, workflow, scheduled writer, atau pipeline baru. Ia **melengkapi** dan tidak mengganti:
- [Cantolan Anak — SQ_IROS_V3_CONTROLLED_READ_WRITE_VERIFICATION_V1](SQ_IROS_V3_CONTROLLED_READ_WRITE_VERIFICATION_V1.md).
- [Cantolan Induk — SQ_INTELLIGENT_REVENUE_OS_V3](SQ_INTELLIGENT_REVENUE_OS_V3.md).
- Safety Gate, Approval Gate, PIC existing, canonical identity, satu master tracker, controlled write gateway, dan satu scheduled writer yang sudah disahkan.

Untuk pemicu persis **KONSEP SQ IROS V3.0**, baca Cantolan Anak dahulu, kemudian Cantolan Induk terkini, kemudian gunakan standar ini pada cara melaksanakan pekerjaan. Pada pekerjaan SQ lainnya, lakukan checkpoint dan pemeriksaan sumber relevan sebelum memberi instruksi. Nama Cantolan sendiri juga dapat dipakai sebagai pemicu eksplisit.

## Aturan inti yang wajib dilakukan
1. **CHECK PREVIOUS WORK FIRST.** Temukan artefak/checkpoint terbaru dan pekerjaan terverifikasi melalui sumber yang tersedia (GitHub, riwayat kerja, file, konektor terkait). Catat pekerjaan **SUDAH DIPERIKSA / BELUM DIPERIKSA / PERLU VERIFIKASI ULANG** beserta alasan dan bukti. Jangan mengandalkan tebakan dari ingatan.
2. **NO REPEAT.** Jangan meminta Owner membuka ulang layar, mengulang UAT, mencari lead, atau mengunggah bukti yang sama apabila sudah ada bukti memadai. Ulang terbatas hanya jika versi berubah, data perlu verifikasi segar, atau ada acceptance gate baru; jelaskan alasan.
3. **CALL TOOLS FIRST.** Gunakan akses/konektor yang memang tersedia dan diizinkan untuk pemeriksaan, tanpa mengklaim akses yang tidak ada. Bila alat tidak tersedia, catat keterbatasan spesifik. Jangan mengirim Owner ke proses manual yang sebenarnya dapat dikerjakan melalui alat.
4. **VERIFIED LINK ONLY.** Sebelum memberikan URL instance/workflow/dokumen, cocokkan terhadap bukti sumber aktual. Bedakan **verified exact endpoint**, **official general portal**, dan **unverified**. Dilarang membuat URL instance dari dugaan nama perusahaan. Ketika link gagal, hentikan loop dan periksa ulang checkpoint.
5. **EXECUTE FIRST, AUTHORIZATION FIRST.** Kerjakan perubahan yang aman dan telah diizinkan dalam batas scope dan alat yang tersedia; minta persetujuan khusus bila tindakan melibatkan produksi, pembayaran, PIC, customer messaging, atau release yang belum diotorisasi. Jangan membuat sistem paralel atau menggandakan tindakan.
6. **ACTUAL READ-BACK.** Sesudah perubahan, baca sumber target aktual secara terpisah; cocokkan target, nilai sebelum/sesudah, identitas objek, timestamp, dan hasil. Test offline, screenshot UI, status workflow Success, API read success, runtime production, dan E2E adalah tingkat bukti berbeda.
7. **ONE NEXT STEP.** Bila hambatan belum selesai, sampaikan hanya tindakan baru terkecil yang mengurangi ketidakpastian, lengkap dengan sebab dan expected evidence. Jangan mengulang navigasi yang sudah terbukti.
8. **STOP ON ERROR, RECOVER FROM EVIDENCE.** Bila instruksi terbukti salah, akui kesalahan spesifik, periksa pekerjaan terdahulu dan versi sumber, tarik rekomendasi yang tidak sah, lalu pilih checkpoint berikutnya. Jangan sekadar mengganti tebakan dengan tebakan baru.

## Siklus kendali wajib
**01 INSPECT → 02 IDENTIFY → 03 EXECUTE (jika diizinkan) → 04 ACTUAL READ-BACK → 05 VERIFY → 06 COMPLETE → 07 CONSISTENCY TEST (jika dijadikan acceptance criterion) → 08 E2E ACCEPTANCE.**

Gunakan **VERIFIED / PARTIAL VERIFIED / HOLD / UNVERIFIED** sesuai bukti. Jangan klaim PASS, LIVE, COMPLETE atau 100% bila hanya lulus sebagian. Pisahkan status koneksi, hasil test synthetic staging, penulisan sukses, penerimaan provider, dan dampak E2E.

### Minimal checkpoint sebelum memberi tindakan
- Target pekerjaan, environment, sumber otoritatif, objek/ID exact, izin saat ini.
- Bukti terakhir: tautan yang telah diverifikasi, commit/PR/Execution ID/screenshot dengan tanggal, hasil read-back, batas cakupan.
- Item selesai yang tidak boleh diulang.
- Satu blocker aktual yang masih terbuka dan satu next best action yang paling kecil.
- Apa yang **tidak** dilakukan: produksi, outbound, perubahan PIC, penulisan RAW, duplikasi, atau bypass gate.

## Checkpoint pengingat SQ — 14 Desember 2026
**Catatan historis; bukan status permanen tanpa baca ulang sumber.**
- Instance n8n SQ yang dibuktikan dengan screenshot Owner: `https://n8n.platformtaarufsunnah.my.id`. Jangan gunakan nama instance Cloud hasil tebakan.
- Workflow `SQ_LEAD_AUTO_DISPATCH_V21_FIRST_AUTOMATIC_UAT`, Execution **#1049** pada 14 Des 2026 pukul 08:00:34, tampil **Succeeded**. Node: Schedule UAT → RUN SYNTHETIC FIXTURE — SUPABASE STAGING → VERIFY AUTOMATIC END-TO-END UAT. Ini **bukti uji sintetis staging**, **bukan** bukti dispatch 12 lead Meta aktual ke Qontak.
- Tiga scheduled run #1047, #1048, #1049 menunjukkan **Success** pada level workflow. Jangan menghitungnya sebagai Production E2E.
- Meta RAW Source Row **215–226**: 12 record disaksikan pada sumber. Pemeriksaan sebelumnya tidak menemukan kecocokan 12 Meta Lead ID tersebut pada tabel intake Supabase produksi/staging yang ditinjau; selisih sumber ini perlu investigasi intake existing, bukan menulis lead baru berdasarkan asumsi.
- Uji Qontak HMAC GET READ-ONLY menghasilkan HTTP 2xx dan 25 deal pada halaman pertama. Ini membuktikan koneksi baca untuk pengujian tersebut, bukan 12 lead tercipta dan bukan hak menulis.
- Jalur lead aktual Google Sheets RAW → intake/dispatch existing → Qontak masih **PARTIAL/HOLD**, root cause dan E2E perlu bukti runtime khusus. Jangan mengulang synthetic UAT, pencarian nomor Inbox yang sama, atau pembukaan instance yang sudah sah.

## Safety Gate tak boleh dilewati
- RAW Meta read-only; PII/contact & consent harus benar; Meta Lead ID tidak boleh dibuat/diganti/duplikat.
- Pertahankan owner/PIC existing, tracker tunggal dan single scheduled writer.
- Tidak ada otomatis WhatsApp/email/CAPI, task Qontak, booking, Finance Verified, pembayaran, harga/seat confirmed, deployment/publish, production DDL atau promosi staging tanpa approval terkait.
- Dokumentasi yang berhasil disimpan **bukan** bukti perubahan runtime. Cantolan ini tidak mengubah izin alat atau status produksi.

## Format laporan minimal
**Scope → Checkpoint reused → Bukti aktual → Tindakan yang dilakukan → Read-back → Tes dan batasnya → Status → Blocker → Satu next action.**

Jika belum dapat mengakses sumber secara langsung: katakan **UNVERIFIED** dengan jelas, hindari tautan/hasil yang dikarang, dan minta hanya bukti/izin minimum yang belum ada.


## Targeted intake diagnosis — 14 Desember 2026
**Bukti langsung dari Library export, tidak boleh dianggap current live configuration:** `SQ_REAL_LEAD_FAMILY20JAN27_INBOUND_V2_CONTROLLED(1).json`, uploaded 11 Des 2026, workflow `WH4oZxnaqUKPELmM`, version `a7132de7-d81d-4047-ac92-ce3eedcd14d4`, 11 node, `active=false`. Google Sheets Trigger menggunakan `rowAdded` polling setiap menit di source sheet yang sama (ID tab `329488595`), lalu Normalize → **PROD LOCK - Owner Approval** → HTTP INSERT PROD → GET Inbox → GET Decision Report dan verifikasi. Cabang Manual Offline UAT terpisah dan tidak memakai network. Di node production lock tertulis `const PROD_APPROVED = false`, sehingga jalur production akan menolak dengan `SQ_PROD_LOCKED: no production write`, dan kunci tambahan hanya mengizinkan satu ID yang disetujui. Jangan mengubah lock tanpa individual lead approval dan release gate.

**Interpretasi dibatasi:** ini **bukti konfigurasi pada export 11 Des**, bukan verifikasi bahwa workflow live 14 Des masih nonaktif/terkunci. Screenshot daftar Executions n8n 8–14 Des yang diberikan Owner menunjukkan `#1043` untuk cabang manual offline workflow ini, bukan eksekusi `Google Sheets Trigger → HTTP INSERT PROD` untuk lead aktual; snapshot daftar tersebut tidak menjamin seluruh histori. Tiga run `#1047–#1049` milik synthetic staging UAT berbeda, bukan bukti intake aktual.

**Hipotesis prioritas:** belum adanya deployment/approval controlled production intake adalah penjelasan yang konsisten dengan 12 Source Row 215–226 yang tidak muncul di dua tabel Supabase yang diperiksa. **Root cause final = UNVERIFIED** sampai ada exact current read-only version/status workflow `WH4oZxnaqUKPELmM` dan daftar actual production execution untuk trigger, beserta per-node output bila ada. Jangan menganjurkan aktivasi hanya dari export historis.

**Satu langkah berikutnya:** periksa **status workflow existing `WH4oZxnaqUKPELmM` pada UI n8n terkini** tanpa Execute/Publish/Retry dan tanpa mengubah PROD_APPROVED, fokus pada Published/Active dan execution real `Google Sheets Trigger`; ambil bukti minimum yang baru, bukan pengulangan #1049. Konektor n8n live untuk audit langsung belum tersedia pada sesi pemeriksaan. Status: **HISTORICAL EXPORT LOCK VERIFIED / CURRENT PRODUCTION CONFIG UNVERIFIED / END-TO-END HOLD**.


## Actual n8n UI read-back — 14 Desember 2026 19:10 WIB
**Sumber bukti baru:** Dua screenshot Owner 14 Des 2026 pukul 19.10.41 dan 19.10.50 WIB, lokasi n8n existing `https://n8n.platformtaarufsunnah.my.id/workflow/WH4oZxnaqUKPELmM` dan `/executions/1043`. Bukti ini dibaca langsung dari gambar Owner, bukan pemeriksaan API konektor n8n.

### INSPECT / actual UI snapshot
- Nama workflow: `SQ_REAL_LEAD_FAMILY20JAN27_INBOUND_V2_CONTROLLED`, ID `WH4oZxnaqUKPELmM`.
- Editor memperlihatkan tombol **Publish** tersedia; menu **Unpublish** tampak nonaktif/abu-abu. Ini adalah bukti kuat workflow **belum published pada saat screenshot**; UI tidak memperlihatkan current version ID atau isi code lock.
- Canvas existing menunjukkan jalur Google Sheets Trigger `rowAdded` → Normalize and Reject Test Lead → PROD LOCK - Owner Approval → HTTP INSERT PROD - ignore duplicates → Classify insert response → GET Inbox Read-back → Verify inbox exact ID → GET Decision Report → Verify decision report. Cabang **Manual Offline UAT → Offline Normalization UAT - NO NETWORK** terpisah.
- Tab Executions untuk workflow ini hanya menampilkan satu item pada screenshot: **#1043, 11 Des 2026 19:09:50 WIB, Succeeded 3.466 s**. Jalur hijau **hanya Manual Offline UAT dan Offline Normalization UAT - NO NETWORK**; seluruh cabang Google Sheets → HTTP INSERT PROD abu-abu (tidak dieksekusi dalam #1043). Ini **bukan** bukti trigger, HTTP POST, Qontak atau production E2E.
- Tidak ada active executions yang tampil pada screenshot. Jangan menyimpulkan bahwa seluruh histori eksekusi telah ditarik; pembatasan hanya daftar yang tampak.
- Export 11 Des 2026 versi `a7132de7-d81d-4047-ac92-ce3eedcd14d4` telah menunjukkan `active=false` dan `const PROD_APPROVED = false;`. Screenshot 14 Des mendukung status **unpublished**, tetapi tidak mengungkap current lock code; jangan mengklaim code-nya diverifikasi live.

### IDENTIFY / bounded conclusion
**Current UI evidence:** workflow intake real lead existing belum published per screenshot. Karena itu, workflow ini **tidak dapat dianggap** sedang mengonsumsi rowAdded secara otomatis pada waktu pengamatan. Selisih 12 RAW ID Source Row 215–226 vs Supabase intake sebelumnya konsisten dengan jalur ini tidak berjalan. Ini belum mengesampingkan kemungkinan jalur lain, belum menguji aktivasi/credential dan **bukan** root-cause E2E final.

### NO REPEAT / security decision
- **SUDAH DIPERIKSA:** instance benar; editor workflow existing; status Published/Unpublish pada 14 Des; history visible #1043; cabang offline only; synthetic UAT #1047–1049 milik workflow lain; 12 RAW IDs vs Supabase prior read-only.
- **JANGAN DIULANG:** membuka editor ini, meminta screenshot #1043, menjalankan ulang offline UAT, mencari instance, atau menjalankan synthetic #1049.
- **HOLD:** Publish/Execute workflow real lead, membuka PROD_APPROVED, mengizinkan semua Meta Lead ID, replay/post ke Supabase/Qontak, mengubah credentials, PIC, CRM task, WA/email, atau menulis RAW/Tracker tanpa approval + gate.
- **Satu next action:** lakukan **release preflight read-only** atas actual current workflow version/credential binding, kode PROD LOCK, dan jalur existing yang relevan; susun safety-gated approval proposal untuk Owner. Bila tidak ada konektor n8n live, jangan menyuruh Owner mengulangi layar yang sudah diperiksa; minta hanya satu bukti minimal baru yang belum ada jika betul-betul diperlukan. Status **UI UNPUBLISHED VERIFIED / DATA FLOW BLOCKED ON THIS WORKFLOW / PRODUCTION E2E HOLD**.

**Catatan:** update dokumentasi ini bukan aktivasi workflow, bukan izin produksi, dan bukan PASS integrasi.


## Release Preflight — Actual Pipeline and Qontak Pilot Contract (14 Desember 2026)

**Ruang lingkup:** IROS-05/06/07/08, READ-ONLY inspection of existing exports in Library and production SQL catalogue. NO live n8n publish/execute, no lead insert/backfill, no task POST, no outbound.

### 1. Source and exact existing components
- Actual Meta RAW source: `SQ_META_LEADS_FAMILY20JAN27_NATIVE_RAW_V2`; source rows **215–226** previously identified; immutable Meta ID / anti-duplicate remain mandatory. Earlier read-only reconciliation found 0/12 matching these in existing production and staging Supabase intake as of the preceding checkpoint. Do not re-run this comparison absent materially new data.
- Intake workflow export uploaded 11 Dec 2026: `SQ_REAL_LEAD_FAMILY20JAN27_INBOUND_V2_CONTROLLED(1).json`, ID `WH4oZxnaqUKPELmM`, export version `a7132de7-d81d-4047-ac92-ce3eedcd14d4`, **11 nodes**, `active=false`. Trigger `rowAdded`, poll 1 minute → normalize → **PROD LOCK - Owner Approval** → HTTP INSERT PROD ignore duplicates → inbox/decision-report read-back. Explicit export lock `PROD_APPROVED=false` and `PILOT_APPROVED_META_LEAD_ID=''`, production-only guard, one approved Meta ID. **No task-create/Qontak POST node in this 11-node workflow.** Live Owner UI screenshot 14 Dec 19.10 WIB showed Publish available and Unpublish disabled; #1043 only manual offline branch green.
- Internal Qontak pilot export uploaded 11 Dec 2026: `SQ_IROS_V3_QONTAK_INTERNAL_OUTBOX_PILOT(1).json`, **ID `FimGQOFgNoS5ZStS`**, version `5510810a-68ab-495f-8eef-66b3d60ebe4d`, **17 nodes**, `active=false`. Starts with **MANUAL INTERNAL TASK PILOT**, then default lock, production outbox readiness check, one-event approval IF, claim, signed POST, GET by task ID, exact owner/name verification and ACK. Export has **`pilotApproved=false`** and blank `outboxId`; false branch routes to **REPORT READINESS - NO QONTAK CALL**. This is an **isolated manual, one-event internal task path**, not a live bridge from the 11-node intake.
- Backend production via authorized read-only SQL: `sq_engine.enqueue_qontak_internal_task_v1(text,uuid,bigint,uuid)`, `claim_qontak_internal_task_v1(uuid,text)`, `record_qontak_internal_task_v1(uuid,text,bigint)`, `ack_qontak_internal_task_v1(uuid,text,bigint,text,bigint)` **all present**. Current query caller had EXECUTE privilege for claim/ack, but **this does not prove n8n's Postgres runtime credential binding/permissions**. Do not call these state-changing functions for verification.
- Historical production outbox shows **one** `qontak_task_internal` event status `sent`, created 6 Dec 2026 12:23:24 UTC. Earlier confirmed one-shot Task #001 is consumed: **never replay it**. One historical sent task is not evidence of intake integration for the 12 current leads.

### 2. Root cause and release gate separation
- **Verified local intake blocker:** UI workflow not published at screenshot and historical export `PROD_APPROVED=false` with blank single-lead allowlist. This workflow must not be represented as currently auto-processing new RAW rows.
- **Verified separate pilot blocker:** Qontak internal worker export has manual-only trigger, `pilotApproved=false`, and no approved outbox ID; therefore it is not authorized to deliver new customer-related tasks.
- **Integration gap:** intake report read-back is a separate workflow from Qontak outbox task pilot; no demonstrated automatic routing/ACK for these 12 Meta IDs. **Do not imply publishing the intake workflow alone solves Qontak integration**.
- **Historical backlog warning:** `rowAdded` is a *new row* event; the 12 already-existing RAW rows cannot be assumed to replay when a workflow is later published. A controlled, single-writer, ID-deduplicated and specifically approved backfill/reconciliation strategy is required if those old rows are to be processed. Never modify RAW rows to force a trigger, and never run all 12 manually as an unapproved shortcut.
- **Not yet verified:** current live n8n version/credentials for both workflows; actual trigger execution for genuine leads; event-by-event intake to report and internal Qontak outbox lineage; consent/PIC/approval; runtime retry/idempotency; at least three genuine scheduled runs and production E2E.
- **Current decision: NO-GO / PRODUCTION RELEASE HOLD.** Synthetic 19/19 and #1047–#1049 successes remain accepted within their exact offline/staging scope. Do not repeat those tests.

### 3. Approval-ready preflight checklist (not approval)
1. **Read-only live n8n access** to exact existing workflow IDs; compare version, published state, active trigger and bound credential *identity*, without exposing secrets.
2. **Scoped one-lead Owner approval** (explicit exact Meta Lead ID, legitimate source, consent, existing PIC, allowed operations). Keep lock default HOLD for all others.
3. **Reconcile existing 12 historical leads** with the master tracker, existing writer and Supabase before any safe backfill; no duplicate or overwrite; separate new event trigger from historical cohort.
4. **Existing runtime wiring proof** intake→outbox→Qontak internal task; preflight permissions, provider GET receipt, immutable evidence and rollback; no WhatsApp/email/CAPI.
5. **Staging regression and actual read-back**, then specifically approved production change and 3 genuine consistency runs, followed by E2E acceptance. Offline synthetic green does not satisfy these gates.

**ONE NEXT STEP:** obtain authenticated **read-only inspection of live n8n workflows** (no publish, execute or credential disclosure) using an explicitly authorized browser/session or connector. Inspect exact current version and connection/credential *status* of the two IDs; do not ask Owner to revisit #1043/#1049 or resubmit earlier screenshots. Stop and request a narrow new access authorization when the tool cannot read the session.

**Read-back status for this section:** documentation is the only intended mutation; production remains unchanged.


## Qontak pilot READ-ONLY readiness contract — 14 Desember 2026
**CHECKPOINT FIRST / NO-REPEAT:** Tanpa browser app tambahan, gunakan kembali export `SQ_IROS_V3_QONTAK_INTERNAL_OUTBOX_PILOT(1).json` di Library; workflow ID `FimGQOFgNoS5ZStS`, version `5510810a-68ab-495f-8eef-66b3d60ebe4d`. Baca langsung query node **VERIFY PROD OUTBOX ROUTE - READ ONLY** dan verifikasi kontrak yang **identik** terhadap project Supabase produksi `SQ_META_CAPI_PROD` melalui konektor terotorisasi. Hasil query: `enqueue_ready=true`, `worker_ready=true`, `task_outbox_count=1`.

**Interpretasi yang aman:** Signature fungsi enqueue/claim/record/ack sesuai kontrak export dan seluruh pemeriksaan privilege yang dijalankan oleh **identitas konektor SQL saat ini** lulus. Ini **tidak** membuktikan identitas dan hak akses credential PostgreSQL di n8n live, kesehatan koneksi runtime atau aksi Qontak. Satu outbox historis tidak boleh diproses ulang; jangan claim/ack/write/POST.

**Batasan saat ini:** akses n8n UI secara langsung dari tool sesi ini tetap tidak tersedia. User memilih tidak menghubungkan opsi browser eksternal; jangan menyarankan ulang alat tersebut. Tidak ada pemicuan task Qontak, aktivasi workflow, backfill, atau perubahan produksi. Tetap **NO-GO / PRODUCTION RELEASE HOLD** sampai current exact live n8n export/credential binding, satu-lead Owner approval, dan end-to-end permission/read-back tersedia. Perbaikan pertama yang diizinkan hanya di area dokumentasi dan pemeriksaan read-only.

**Next action:** tahan runtime; pertahankan hasil ini sebagai baseline dan jangan meminta bukti yang sudah ada. Bila Owner menyediakan jalur akses n8n yang diotorisasi kemudian, inspeksi hanya parameter yang belum terbukti, bukan seluruh halaman ulang.


## Production renderer read-back — 14 Desember 2026 (no redeploy)
Owner requested fast activation through actual Production E2E. Before any deployment, live READ-ONLY SQL on Supabase production `SQ_META_CAPI_PROD` identified an important configuration change versus the 11 Dec architecture checkpoint:

- `sq_engine.render_ap_draft_v33(text,jsonb,timestamptz)` **currently contains the J.A–J.E draft-only extension** and `jae_version='V1.0-DRAFT-ONLY'` plus `jae_execution_status='HOLD'`. Live definition MD5: `8518c94924cceb0f5fe448c724821ea6`. Compared with existing QA candidate `qa/SQ_IROS_V3_JAE_PRODUCTION_RENDERER_COMPAT_CANDIDATE_V1.sql` Git blob `b03e847a594ecbb62ed1be67a0ac1debace86371`, normalized function body is identical except trailing SQL statement semicolon. **Do not redeploy candidate**; it still contains a preflight check expecting old live hash `6e4c2d1805c20fb00bc3b6b95ce47805` and would intentionally raise `SQ_RENDERER_VERSION_CONFLICT`. No DDL was performed in this inspection.
- `meta_lead_inbox` = **176**, last row created `2026-12-04 15:53:49.64051+00`; `sq_lead_decision_reports` = **176**, all 176 have full A–P and required legacy J.A/J.B draft fields; **0** have the new JAE marker in *stored rows*. This is NOT evidence renderer is absent; new code has not been exercised by a new intake row in this inspected period.
- One historical Qontak approval/outbox already exists, `qontak_unsent_outbox=0`. Reuse historical task as evidence only, do not replay. Existing `sq_engine.enqueue_qontak_internal_task_v1` requires one source-validated Family Meta ID, matching report ID, approved Qontak owner ID, distinct approval UUID, and complete A–P/J.A/J.B draft. It writes approval and outbox; do not invoke for read-only testing.
- Therefore **current confirmed blocking layers** are live n8n intake unpublished, existing owner/one-ID lock, backlog rowAdded semantics, Qontak manual pilot default lock/no new approved outbox and missing current n8n runtime access. Renderer reinstallation is **not** one of the remaining actions.
- Production E2E must show for a specifically authorized new eligible pilot: provenance/consent/PIC → intake insertion and exact read-back → fresh report with JAE markers → scoped internal Qontak approval/outbox → actual n8n task POST and provider GET (no customer message) → ACK and durable evidence → three genuine consistency runs. Offline tests are already complete; do not replay them.
- **Status: PROD RENDERER PRESENT / INTAKE & QONTAK UNRELEASED / E2E HOLD.** User declined TinyFish due to prior disruptive experience: do not suggest or use it.
