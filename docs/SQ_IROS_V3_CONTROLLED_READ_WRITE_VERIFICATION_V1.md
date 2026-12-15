# KONSEP SQ IROS V3.0 — Cantolan Anak
Technical ID: SQ_IROS_V3_CONTROLLED_READ_WRITE_VERIFICATION_V1
Disetujui Owner SQ: 5 Desember 2026.
Frasa pemicu persis: **KONSEP SQ IROS V3.0**.

## Aturan pemicu
Setiap Owner menggunakan frasa pemicu tersebut untuk pekerjaan SQ, baca cantolan anak ini terlebih dahulu, lalu [Cantolan Induk SQ INTELLIGENT REVENUE OS V3.0](SQ_INTELLIGENT_REVENUE_OS_V3.md) versi terkini. Terapkan keduanya terhadap ruang lingkup tugas aktual pada 10 Intelligence Layers. Standar default adalah CONTROLLED READ-WRITE + ACTUAL READ-BACK VERIFICATION, bukan hanya READ-ONLY. Instruksi eksplisit read-only untuk tugas tertentu dan semua batas kewenangan tetap mengikat. Frasa ini tidak memperluas hak akses, bukan persetujuan Finance atau release, dan tidak memicu pengiriman pesan atau tindakan di luar tugas.

## Mandatory Execution Cycle
1. INSPECT — periksa kondisi aktual, sumber kebenaran, bukti terakhir dan pekerjaan yang sudah verified.
2. IDENTIFY — identifikasi kekurangan, dampak, scope, izin, risiko dan approval gate.
3. EXECUTE — langsung ambil alih perubahan yang aman dan diizinkan, gunakan sistem existing, bukan sekadar rekomendasi atau mengulang pekerjaan verified.
4. READ-BACK — baca ulang target aktual secara independen, cocokkan hasil sebelum/sesudah dengan perubahan yang dimaksud.
5. VERIFY — uji fungsi, regresi, integrasi dan dampak; catat bukti, identitas objek/commit/run yang relevan, dan batas pengujian.
6. COMPLETE — perbaiki kekurangan yang masih dapat diselesaikan dalam scope; laporkan blocker nyata yang memerlukan akses atau persetujuan.
7. E2E ACCEPTANCE — PASS hanya jika acceptance gate terkait lulus dengan bukti aktual. Pisahkan konfigurasi tersimpan, staging, runtime production, dan E2E; jangan klaim 100% bila belum terbukti.

## Batas kewenangan
| Komponen | Ketentuan |
|---|---|
| GitHub | Controlled Read-Write dalam branch/PR yang diizinkan |
| Vercel | Controlled Deployment dengan release gate dan verifikasi |
| Supabase Staging | Controlled Read-Write, pengujian terisolasi |
| Supabase Production | Hanya perubahan yang diizinkan dan teruji, tanpa bypass gate |
| Master Conversion Tracker | Controlled Write Gateway, satu scheduled writer existing; koordinasi agar tidak ada penulis bersaing |
| n8n dan Qontak | Controlled Configuration & Execution sesuai izin, UAT dan approval gate |
| Automation existing | Controlled Update; pertahankan scope dan jadwal yang disetujui |
| Raw Meta Lead Sheet | READ-ONLY |
| SQ Follow-up Monitor — 3 PIC | READ-ONLY |
| PIC existing | Pertahankan; review-only bukan assignment resmi |
| Product Master dan Finance | Approval wajib; jangan mengarang harga, seat, persetujuan atau DP verified |
| WA, email, CAPI | Jangan aktifkan pengiriman otomatis tanpa approval yang spesifik dan seluruh gate terkait |
| GA4/GTM | Consent, privacy dan larangan PII tetap berlaku |

Pertahankan canonical identity, sumber data otoritatif per domain, engine A–P, tracker, dispatch, PIC dan single scheduled writer existing. Jangan membangun sistem paralel. Jangan memindahkan atau mengubah nama teknis existing tanpa alasan dan izin. Bila akses tidak tersedia, laporkan blocker secara spesifik; jangan menyatakan perubahan berhasil tanpa read-back.

## Mandatory output
Scope/layer; kondisi awal; perubahan aktual dan bukti; hasil read-back; hasil tes; status VERIFIED/PARTIAL/HOLD/UNVERIFIED; blocker; langkah penyelesaian berikutnya. Tidak boleh mengklaim PASS tanpa bukti.

## Penegasan Owner — 6 Desember 2026
Status ketentuan: BERLAKU. Frasa persis **KONSEP SQ IROS V3.0** mengaktifkan mode default **CONTROLLED READ-WRITE + ACTUAL READ-BACK VERIFICATION**, bukan READ-ONLY menyeluruh. Ambil alih pekerjaan yang aman, relevan, dan telah diizinkan dalam scope tugas; jangan berhenti pada audit, rencana atau instruksi manual jika perubahan dapat dilaksanakan dan diverifikasi langsung. Gunakan kembali komponen existing; jangan membuat sistem paralel atau mengulang pekerjaan yang sudah verified.

READ-ONLY tetap wajib untuk Raw Meta Lead Sheet, SQ Follow-up Monitor — 3 PIC, konektor yang memang hanya memiliki akses baca, serta tugas/sumber yang secara eksplisit dibatasi READ-ONLY atau TEST ONLY tanpa write. Audit historis yang read-only bukan perubahan mode default. Mode default tidak memberikan izin teknis baru, tidak menggantikan persetujuan Finance/Product Master, release, akses, consent, UAT, outbound, atau otorisasi perubahan produksi yang diperlukan. Jika izin atau bukti tidak tersedia, tahan bagian terkait, selesaikan pekerjaan lain yang diizinkan, dan laporkan blocker spesifik. Pertahankan PIC existing, canonical identity, anti-duplikasi, satu master tracker dan single scheduled writer. Jangan otomatis mengirim WhatsApp/email/CAPI; jangan menciptakan bukti, DP verified, atau PASS.

Untuk setiap perubahan yang diizinkan: INSPECT → IDENTIFY → EXECUTE → ACTUAL READ-BACK → VERIFY → COMPLETE → E2E ACCEPTANCE. Pisahkan keberhasilan penyimpanan konfigurasi, hasil uji terisolasi, runtime aktual dan E2E. Catat sumber/ID bukti, scope, perubahan, hasil read-back, pengujian, blocker dan status VERIFIED/PARTIAL/HOLD/UNVERIFIED. Terapkan cantolan anak terlebih dahulu lalu cantolan induk terbaru; dokumen ini tidak mengganti technical ID, jadwal, kewenangan atau gate existing.

**EXECUTE FIRST — VERIFY ACTUALLY — COMPLETE FULLY.**

## Protokol wajib anti-loop navigasi Mekari Qontak — 8 Desember 2026

Instruksi Owner berlaku untuk seluruh pekerjaan Mekari Qontak ketika **KONSEP SQ IROS V3.0** dipakai, termasuk lintas room/chat. Sebelum menyarankan klik, membuka halaman, meminta screenshot baru, atau mengulang uji:

1. **CHECK PRIOR WORK FIRST:** gunakan alat untuk memeriksa versi terbaru Master Arsip Navigasi Mekari Qontak di Library beserta checkpoint, URL, timestamp, screenshot dan status. Jangan mengandalkan ingatan atau screenshot yang terakhir ditampilkan saja. Gunakan arsip terbaru (misalnya V32 atau versi lebih baru yang ditemukan), bukan dokumen V27/V26 lama sebagai sumber tunggal.
2. **URL/PAGE EXACT MATCH:** normalisasi rute halaman; bandingkan apakah halaman, submenu, tab, tombol `Manage`, atau target pemeriksaan sudah dibuka. Tuliskan `SUDAH DIPERIKSA / BELUM DIPERIKSA / PERLU VERIFIKASI ULANG` dan bukti pendukung. Kunjungan ke daftar Channel integrations tidak otomatis membuktikan halaman detail WhatsApp atau routing AI Agent.
3. **NO REPEAT:** jangan minta pengguna mengulang halaman atau tes yang telah VERIFIED hanya untuk melihat status yang sama. Verifikasi ulang hanya bila ada perubahan konfigurasi, data dinamis yang perlu bukti segar, persyaratan runtime/E2E, atau arsip belum membuktikan hal tertentu. Jelaskan *mengapa* pengulangan terbatas dibutuhkan.
4. **ONE NEXT STEP:** jika halaman sudah pernah diperiksa, langsung arahkan ke checkpoint terdekat yang belum terbukti; sebutkan tindakan *baru* minimum tanpa instruksi berulang dan tanpa membuat sistem paralel. Jangan ulang navigasi `Settings → Integrations → Channel integration` bila status `Connected` dari bukti masih relevan.
5. **ACTUAL READ-BACK:** untuk perubahan konfigurasi yang diizinkan, bandingkan sebelum-sesudah dan catat bukti aktual pada arsip/master existing. Jaga pemisahan `UI CONNECTED` vs nomor WhatsApp tepat vs routing AI Agent vs waktu respons 0–5 menit vs E2E PASS.
6. **SAFETY:** tetap berlaku semua gate IROS V3.0: tidak Disconnect/Reconnect, regenerasi token, mengaktifkan pengiriman otomatis, menimpa PIC, atau membuat workflow/CRM/lead duplikat tanpa izin/UAT/release gate. Jika akses alat ke UI tidak ada, gunakan arsip lalu minta satu screenshot yang spesifik dan belum pernah tersedia.

Checkpoint faktual 8 Desember 2026: `https://chat.qontak.com/integrations/landing-page` telah dibuka berulang pada 14 Nov dan 8 Des. Screenshot baru di `https://chat.qontak.com/integrations/whatsapp` menunjukkan satu baris akun **CS Travel Umroh Sahabat Qolbu**, tipe koneksi **WhatsApp Cloud**, nomor bisnis SQ yang diminta Owner, dan status **Connected**. Hal ini mengonfirmasi identitas nomor dan status channel pada waktu screenshot, **bukan** routing ke `SQ_FAMILY_20JAN27_QA`, status AI Agent, atau SLA E2E 0–5 menit. Setelah itu prioritas verifikasi adalah **routing/channel assignment AI Agent existing**, dengan terlebih dulu mencari catatan pengujian/halaman AI Agent pada Master Arsip terbaru.

Protokol ini menambah disiplin checkpoint, tidak mengubah komponen existing, kewenangan, atau gate pelaksanaan.


## Owner approval 11 Desember 2026 — SQ_FAST_RESPONSE_HUMAN_TOUCH_V1_0 + SQ_CONSULTATIVE_SELLING_DECISION_MIGRATION_V1_0
Berlaku mulai pemeriksaan source row 205 dan setiap lead baru atau re-analysis material lead lama, semua PIC/room dan program dalam scope A–P existing. Penambahan subbagian J.C/J.D/J.E, bukan kode A–P, kolom, tracker, workflow atau writer baru. J.A/J.B tetap wajib draft atau HOLD. Semua output manual review; tidak memberi izin outbound, panggilan, VN, assignment, harga, release, CAPI, DP atau booking otomatis.
- J.A: WhatsApp personal singkat, satu pertanyaan sesuai Q6/histori. J.B: email lengkap subject/body/recipient terverifikasi atau HOLD. J.C: waktu usulan WIB, opening 20–30 detik, izin bicara, pertanyaan utama, konsultasi 2–5 menit, closing/next agreed step. J.D: script VN personal 15–25 detik, hanya jika relevan, terutama setelah panggilan tidak terjawab; jangan mengeklaim sudah menelepon jika belum. J.E: objective; bottleneck K1/K2/K3; strategi; pertanyaan; objection handling faktual; decision building; micro-commitment sukarela; target migrasi; evidence required; NBA setelah konsultasi. Setiap subbagian nonempty draft/rekomendasi atau HOLD/N/A beralasan. Personalisasi dari data aktual; tidak mengulang pertanyaan terjawab atau pesan SENT; consent, valid contact, existing PIC, owner-exclusive dan customer stop-contact gate. Invalid contact: arsipkan dengan bukti; no outreach. Jangan menyamakan owner-exclusive dengan customer STOP.
- SLA 0–5 menit sejak Meta created_at sampai first response aktual; J.C usulan menit 5–15 untuk P0/P1, selektif P2/P3 high-value >=5 pax, hanya jika izin panggilan, histori, jam wajar dan approval terpenuhi; satu percobaan, tidak spam. VN selektif setelah tidak terjawab; H+1 hari kerja/H+3/H+7 review bersyarat, tidak reset SLA atau otomatis menjadwalkan/mengirim. Hentikan jika penolakan; P3 biasa HOLD J.C/J.D. Tidak wajib memakai semua channel. Hourly monitor fallback, bukan SLA realtime.
- J.E consultation ladder: P3 discovery (keinginan/kebutuhan); P2 solution (program, anggaran, kamar); P1 decision (keberatan, keputusan keluarga, quote); P0 commitment (booking intent/registrasi/DP). K1 fit, K2 finansial, K3 persetujuan; target satu kemajuan terukur minimal, bukan manipulasi/tekanan. P3→P2 kebutuhan/minat lebih jelas; P2→P1 program fit/minat/kesiapan pembelian didukung bukti; P1→P0 hanya seluruh gate: program/date/room/approved price/availability, decision consent, explicit booking intent dan current DP commitment. Dapat melompat/turun berdasarkan bukti; tidak perlu urutan kaku; aktivitas outbound sendiri bukan bukti migrasi. P0 owner priority ≠ formal DP Ready; DP Reported ≠ Finance Verified ≠ Booking Confirmed. Preserve historical engine score/version, official program-specific rule; no Family scoring for Ramadhan, no new score rule.
- Integrasi A–P: A contact/consent/history; B K1–K3 actual vs form; C Q1–Q6 original, Q7 evidence; D existing score/stage/NBA+J.E; E bottleneck; F approved quote vs estimate; G evidence migration; H conversion/consult; I SLA clocks; J.A–J.E; K alternate verified product; L P0/Finance gates; M coverage vs completion; N checklist V2 (history/validity, K1–K3/Q, NBA, review J.A–E, WA/email/call/VN each applicable, evidence/re-analysis, tracker actual read-back; J.E objective & result in evidence); O dedup channel and decision KPIs; P decision/NBA/owner. J remains one code, total 16 codes and 11 milestones unchanged. Record J.C/D/E in existing J notes/evidence, N tasks, no rewriting old verified records or backfill without material change. Distinguish DRAFT/HOLD/N/A/ATTEMPTED/CONNECTED/SENT/RESPONSE/CONSULTED vs DONE with evidence. Evidence ID per actual event, date/time WIB if known, channel, direction, exact reference, owner, result and gate; no recording calls without appropriate permission. No invented timestamps, status, receipt, response, appointment, price, or DP. Evidence history immutable.
- O KPIs unique lead/cohort, N/A unknown/zero denom: WA response/responded ÷ contacted; call connect/unique connected ÷ unique attempted; VN response/responded after VN ÷ unique VN sent (not claim delivery); consultation/unique substantive consultation ÷ valid leads; decision progress/consulted leads with evidenced K change ÷ consulted; migration from starting cohort with timestamp & evidence, track downward/jumps separately; consultation-to-DP verified ÷ consulted; average created-to-finance-verified DP among verified; CPDP matched spend/unique verified DP leads. Compare time window/cohort, do not attribute causality to last channel or historic work to current PIC. Include opt-outs, workload, first response, invalid contact rate. No new numeric KPI targets without approval.
- Rollout: manual analysis and master guidance effective now; central writer and room monitors update only existing scope/prompt, retain schedules, permission and actual read-back. Supabase/n8n/Qontak/Vercel runtime only after approved isolated regression, exact existing renderer/consumer contract, no live release without gate. Config/doc read-back not E2E. Historical reports unchanged, do not mark structurally complete J.A–E unless checked. Consistency three actual scheduled runs before runtime PASS. No duplicate writer or automated outbound.

## Standar kerja lintas-SQ — CHECKPOINT FIRST / NO REPEAT (14 Desember 2026)
Untuk setiap pekerjaan SQ, gunakan [SQ MASTER CHECKPOINT FIRST — NO REPEAT & VERIFIED EXECUTION V1.0](SQ_MASTER_CHECKPOINT_FIRST_NO_REPEAT_VERIFIED_EXECUTION_V1_0.md) sebagai prosedur anti-pengulangan dan validasi sumber **sebelum** navigasi, permintaan screenshot, rekomendasi tautan atau eksekusi. Identitas teknis: `SQ_MASTER_CHECKPOINT_FIRST_NO_REPEAT_VERIFIED_EXECUTION_V1_0`. Aturan ini **melengkapi**, tidak mengubah scope, urutan baca Cantolan Anak→Induk, izin, PIC, data, workflow, single scheduled writer maupun Safety/Approval Gate yang ada. Jangan nyatakan E2E PASS hanya karena scheduled synthetic UAT berhasil.
