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
