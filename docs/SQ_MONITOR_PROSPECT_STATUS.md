# Monitor SQ dan Admin website

Kode ini disiapkan pada cabang CRM Bridge untuk uji terbatas. Fitur bawaan nonaktif. Tidak ada perubahan pada basis data, akses staf, atau alur transaksi. Catatan Owner tetap privat di Monitor. Perubahan resmi hanya melalui halaman Admin website dengan akun yang berwenang.

## Sumber dan batas akses

Monitor membaca status tindak lanjut satu prospek terpilih saat tab aktif. Permintaan internal POST /api/v1/sq-monitor/prospect-status hanya melakukan SELECT. Badan JSON hanya memuat alias acak. Server memeriksa otorisasi khusus, pasangan ID prospek dan ID akun, lalu mengembalikan prospectId, status dan updatedAt. Status CONVERTED berarti prospek sudah menjadi jamaah. Status ini tidak membuktikan DP atau pelunasan. Monitor tidak dapat meminta daftar prospek, kontak, pesan, lampiran, maupun nominal.

## Uji pada lingkungan terpisah

1. Jalankan node --test src/tests/monitorStatus.test.js dari folder backend. Sediakan satu prospek uji di database nonproduksi dan periksa kecocokan ID akun secara manual. Jangan cocokkan lewat nama, nomor telepon atau urutan tabel.
2. Simpan nilai rahasia melalui pengelola konfigurasi masing-masing server. SQ_MONITOR_READ_TOKEN adalah token acak khusus baca yang sama, berformat base64url tanpa padding sepanjang 43 sampai 128 karakter. Pisahkan token uji dari token produksi. Jangan gunakan cookie Admin, token pengguna, atau kunci layanan lain. Jangan merekam header Authorization, badan permintaan atau berkas konfigurasi.
3. SQ_MONITOR_READ_PAIRS pada backend berupa larik JSON. Setiap objek berisi alias acak 24–80 karakter URL-safe, prospectId dan userId berupa bilangan bulat positif. SQ_WEBSITE_PAIRS pada Monitor juga berupa larik JSON. Setiap objek berisi alias dan prospectId yang sama, canonicalId dan metaLeadId berupa teks yang sudah dicocokkan dari tracker. Gunakan pasangan unik yang disetujui. Jangan gunakan data kontak sebagai alias.
4. SQ_WEBSITE_STATUS_URL di Monitor menunjuk ke HTTPS pada domain resmi SQ dengan path /api/v1/sq-monitor/prospect-status. Aktifkan SQ_MONITOR_READ_ENABLED=true hanya pada dua server pengujian setelah verifikasi akses. Muat ulang Monitor. Pilih lead terverifikasi. Pastikan hanya status prospek yang tampil. Ubah status prospek uji melalui Admin website. Baca ulang dari Monitor dalam siklus 15 detik dengan tab aktif lalu cocokkan ID, status, dan waktu perubahan.
5. Uji token salah, ID akun berubah, pasangan rangkap, alias hilang, server terputus, dan data tanpa verifikasi. Tidak boleh muncul status sukses atau tautan edit spesifik bila pembacaan gagal. Pastikan riwayat pembayaran, PIC, tracker dan pesan tidak berubah.

## Keputusan peluncuran

Tahan aktivasi produksi sampai uji di atas selesai dan Owner menyetujui peluncuran terpisah. Untuk menghentikan sinkronisasi, nonaktifkan SQ_MONITOR_READ_ENABLED di kedua server dan muat ulang. Hapus pasangan yang dicabut dari kedua konfigurasi. Jalur website sendiri tetap menggunakan login serta izin yang sudah ada.
