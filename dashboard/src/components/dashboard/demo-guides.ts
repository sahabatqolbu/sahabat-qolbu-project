export type Guide = readonly (readonly [target: string, title: string, description: string])[];

const packageForm: Guide = [
  ["Info Dasar", "Bedakan setiap keberangkatan", "Masukkan nama yang memuat program dan periode. Contoh: Umroh Keluarga Februari. Pastikan tipe paket sesuai layanan yang ditawarkan."],
  ["Bandara Keberangkatan", "Susun rute penerbangan", "Pilih bandara asal Indonesia. Datang Saudi adalah kota pertama dan Pulang Saudi adalah titik keluar. Madinah lalu Jeddah berarti MED-JED."],
  ["Tanggal Berangkat", "Hitung durasi", "Masukkan kedua tanggal dan cek durasi termasuk hari pertama serta terakhir. Contoh 1 sampai 9 Februari berarti 9 hari."],
  ["Harga", "Isi tarif dan kuota", "Gunakan harga per orang. Kosongkan harga diskon jika tidak ada promo. Isi Total Seat sesuai alokasi keberangkatan, bukan jumlah kamar."],
  ["Harga berdasarkan Tipe Kamar", "Bedakan tarif kamar", "Double untuk 2 orang, Triple 3, Quad 4 dan Quint 5. Jika Quad Rp29 juta per orang, isi 29000000, bukan total empat orang."],
  ["Fasilitas", "Jelaskan cakupan", "Masukkan satu fasilitas per baris. Pisahkan biaya yang harus ditanggung jamaah ke Tidak Termasuk. Jangan menjanjikan bonus yang belum dikonfirmasi."],
  ["Maskapai", "Pilih penerbangan", "Ambil maskapai dari data master. Gunakan Planning bila masih rencana, Confirmed jika sudah pasti. Tanggal issued merujuk ke penerbitan tiket."],
  ["Hotel", "Tentukan hotel utama", "Pilih hotel Makkah dan Madinah berdasarkan kota. Jika belum ada, lengkapi master hotel terlebih dahulu. Periksa status konfirmasi tiap hotel."],
  ["Pilihan", "Tambahkan alternatif", "Data utama menjadi pilihan pertama. Tambahkan opsi hanya bila ada alternatif, misalnya hotel Makkah berbeda. Periksa harga per kamar dan flyer pilihan kedua."],
  ["Konten", "Susun isi paket", "Urutkan kegiatan harian lalu lengkapi syarat pendaftaran, ketentuan, dan cara daftar. Cocokkan hari terakhir dengan jadwal penerbangan."],
  ["Media", "Pasang materi perjalanan", "Gunakan brosur utama untuk pilihan standar dan PDF jadwal yang sesuai tanggal. Pastikan harga pada flyer sama dengan kolom harga."],
  ["Published", "Tinjau sebelum menyimpan", "Status aktif mengatur ketersediaan, Published mengatur penayangan. Untuk latihan biarkan publikasi mati. Simpan lalu buka detail untuk memeriksa hasil."],
];
const userForm: Guide = [
  ["Nama Lengkap", "Siapa pemilik akun?", "Gunakan nama pemilik akun atau perwakilan keluarga. Cari dulu di daftar user agar tidak membuat akun kedua untuk orang yang sama."],
  ["Email", "Siapkan identitas login", "Gunakan email unik, misalnya peserta01@example.com. Pakai kontak fiktif dan jangan kirim kredensial simulasi ke nomor asli."],
  ["Role", "Tentukan akses", "Calon Jamaah untuk peminat, Jamaah untuk peserta, dan Agen untuk mitra. Jangan berikan akses Admin hanya untuk mencoba alur pendaftaran."],
  ["Jenis Akun Jamaah", "Daftarkan keluarga", "Saat membuat user Jamaah pilih Keluarga/Rombongan. Satu perwakilan digunakan untuk login. Periksa apakah nama perwakilan sudah tercantum sebelum menambah anggota."],
  ["Tambah Anggota", "Periksa jumlah peserta", "Isi nama serta hubungan masing-masing. Contoh keluarga empat orang: pastikan daftar akhir berisi empat nama unik, bukan lima."],
  ["Paket Umrah", "Hubungkan keberangkatan", "Pilih paket aktif sesuai tanggal. Jika belum muncul, cek status paket dan tunggu daftar selesai dimuat. Setelah pendaftaran, periksa harga masing-masing anggota."],
  ["Buat User", "Cek hasil pendaftaran", "Setelah disimpan, cocokkan email login dan nomor booking. Cari anggota di daftar Jamaah sebelum menginput pembayaran. Pengiriman email dinonaktifkan di demo."],
];
const schedule: Guide = [
  ["Bulan", "Kelompokkan jadwal", "Gunakan satu periode untuk keberangkatan dalam bulan yang sama. Beri nama program yang membedakan kelompok jadwal."],
  ["Tanggal", "Isi baris keberangkatan", "Gunakan baris berbeda jika tanggal, durasi, penerbangan atau hotel berbeda. Periksa rute datang dan pulang sesuai tiket."],
  ["Quad", "Masukkan harga per peserta", "Bandingkan kolom Quad, Triple dan Double. Jangan masukkan nilai total satu kamar. Periksa angka nol sebelum menyimpan."],
  ["Simpan", "Periksa daftar", "Cek tanggal berulang dan harga tiap varian. Daftar jadwal memudahkan perbandingan, sedangkan Paket Detail dipakai untuk program lengkap."],
];
const master = {
  hotels: ["hotel", "Nama Hotel", "Pilih kota yang tepat agar hotel tersedia di pilihan Makkah atau Madinah. Isi bintang, jarak dalam meter, alamat dan tautan Google Maps.", "Pisahkan fasilitas per baris. Tambahkan foto kamar dan gedung, lalu tautan video yang dapat dibuka publik."],
  airlines: ["maskapai", "Kode Maskapai", "Gunakan kode maskapai seperti SV, bukan kode bandara JED. Lengkapi nama, negara dan logo.", "Deskripsi, fasilitas, foto dan video menjelaskan layanan umum. Tanggal serta rute diatur di paket."],
  airports: ["bandara", "Kode IATA", "Isi tiga huruf IATA, misalnya CGK untuk Soekarno-Hatta. Jangan masukkan kode penerbangan.", "Cocokkan nama, kota dan negara. Bedakan bandara asal Indonesia dengan bandara masuk dan keluar Saudi."],
  banks: ["rekening bank", "Nama Bank", "Masukkan bank, nomor rekening dan pemilik. Pertahankan angka nol di depan nomor. Di demo gunakan nomor fiktif.", "Periksa cabang dan status aktif. Pastikan rekening yang dipilih di dokumen pembayaran sesuai dengan pemiliknya."],
  "agent-levels": ["level agen", "Nama Level", "Tentukan nama level, bintang, harga dan urutan. Gunakan slug unik untuk membedakan tiap tingkat.", "Pisahkan minimal closing untuk naik level dari syarat bertahan dan batas periode evaluasi."],
};
const staff: Guide = [
  ["Nama Lengkap", "Siapkan akun staf", "Gunakan satu akun per staf agar aktivitasnya bisa dibedakan. Cari email di daftar staf sebelum membuat akun."],
  ["Email", "Periksa kontak", "Masukkan email unik dan telepon fiktif. Pastikan tidak memakai identitas jamaah untuk staf operasional."],
  ["Status", "Periksa akses", "Simpan lalu periksa status di daftar staf. Bila akses tidak digunakan lagi, nonaktifkan akun alih-alih membagikannya ke staf lain."],
];
const article: Guide = [
  ["Judul", "Tulis judul yang spesifik", "Contoh: Cara Memilih Hotel Dekat Masjid Nabawi. Periksa slug sebelum publikasi karena perubahan alamat bisa memutus tautan lama."],
  ["Ringkasan", "Buat cuplikan", "Tulis manfaat utama dalam satu atau dua kalimat. Pilih kategori dan gunakan tag yang sesuai topik."],
  ["Hubungkan ke", "Kaitkan layanan", "Untuk ulasan hotel atau maskapai, pilih jenis layanan lalu data master yang tepat. Artikel umum tidak perlu dikaitkan."],
  ["Cover Artikel", "Bedakan sampul dan isi", "Cover digunakan sebagai gambar utama. Sisipkan gambar isi lewat editor di antara paragraf yang relevan."],
  ["Konten Artikel", "Rapikan bacaan", "Gunakan heading untuk subjudul, paragraf pendek dan daftar untuk langkah. Cek urutan foto dan teks sebelum menyimpan."],
  ["SEO", "Tinjau publikasi", "Isi judul dan deskripsi pencarian sesuai isi. Pilih Draft jika masih perlu diperiksa. Jangan gunakan materi pribadi pada demo."],
];

const assetForm: Guide = [
  ["Nama Aset", "Beri identitas unik", "Gunakan nama yang mudah dicari dan bedakan unit sejenis dengan kode inventaris. Jangan simpan kata sandi atau kunci akses akun."],
  ["Jenis", "Catat kondisi awal", "Bedakan perangkat fisik dengan akun. Gunakan identitas simulasi dan catat kondisi atau kelengkapan untuk dibandingkan saat kembali."],
  ["Simpan", "Periksa inventaris", "Simpan lalu cari kembali kode di daftar. Buka detail aset untuk proses penyerahan kepada penanggung jawab."],
];
export const pageGuides: Record<string, Guide> = {
  assets: [
    ["Daftar Aset", "Periksa inventaris", "Cari kode atau nama sebelum menambah aset agar satu perangkat tidak dicatat dua kali."],
    ["Tambah Aset", "Daftarkan aset", "Buat satu catatan untuk setiap perangkat atau akun. Jangan masukkan password, token, atau data perangkat asli."],
    ["Status", "Temukan penanggung jawab", "Buka detail untuk memeriksa pemegang dan riwayat. Catat pergantian melalui pengembalian dan serah terima baru."],
  ],
  "assets/create": assetForm, "assets/:id/edit": assetForm,
  "assets/:id": [
    ["Edit", "Cocokkan aset", "Cek identitas dan kondisi. Edit dipakai untuk memperbaiki rincian, bukan untuk mencatat pemindahan pemegang."],
    ["Serah Terima", "Tetapkan pemegang", "Pilih penanggung jawab, periksa tanggal, kelengkapan dan kondisi. Periksa kembali sebelum menyimpan."],
    ["Pengembalian", "Akhiri pemakaian", "Saat aset dikembalikan catat kondisi akhir lalu cek status dan dokumen. Gunakan bukti simulasi saja."],
  ],
  "assets/handover": [
    ["Serah Terima", "Cek riwayat penyerahan", "Cocokkan kode aset, pemegang dan tanggal dengan unit yang diserahkan."],
    ["Dokumen", "Lengkapi bukti", "Periksa surat serah terima dan pastikan kedua pihak sesuai. Dalam demo jangan unggah tanda tangan asli."],
  ],
  "assets/returns": [
    ["Pengembalian", "Telusuri aset kembali", "Cocokkan pemegang terakhir dan tanggal pengembalian. Periksa kondisi dan kelengkapan terhadap catatan awal."],
    ["Status", "Siapkan penggunaan ulang", "Buka detail aset dan pastikan pemegang sebelumnya sudah selesai sebelum penyerahan berikutnya."],
  ],
  "assets/documents": [
    ["Dokumen", "Pilih surat", "Bedakan surat penyerahan dan pengembalian. Cocokkan kode, nama pihak serta tanggal sebelum mencetak."],
    ["Upload", "Arsipkan bukti", "Pasangkan dokumen yang ditandatangani dengan transaksi yang sesuai. Buka ulang untuk memastikan berkas terbaca. Gunakan contoh fiktif."],
  ],
  "packages/create": packageForm, "packages/:id/edit": packageForm,
  "packages/schedules/create": schedule, "packages/schedules/:id/edit": schedule,
  "packages/:id": [
    ["Seat", "Pastikan ketersediaan", "Periksa tanggal, sisa kursi dan status pendaftaran. Jumlah kursi kosong belum tentu berarti pendaftaran masih dibuka."],
    ["Harga", "Bandingkan kamar", "Bandingkan tarif per orang untuk setiap tipe kamar. Pastikan pilihan hotel yang dibaca sesuai dengan varian peserta."],
    ["Maskapai", "Periksa layanan", "Bandingkan status tiket, hotel Makkah dan Madinah dengan rencana. Jangan menyampaikan layanan Planning sebagai kepastian."],
    ["Gambar Brosur", "Cek materi", "Periksa brosur utama dan foto alternatif. Gunakan Edit Paket bila informasi harga atau jadwal tidak cocok."],
    ["Itinerary", "Tinjau kegiatan", "Buka itinerary untuk mencocokkan kegiatan tiap hari dengan durasi. Gunakan jadwal terbaru sebagai acuan."],
  ],
  "packages/:id/itinerary": [
    ["Itinerary", "Periksa program", "Cocokkan nama paket dan tanggal berangkat sebelum memeriksa urutan kegiatan."],
    ["Hari", "Cek setiap hari", "Mulai dari keberangkatan, perpindahan kota, ibadah hingga kepulangan. Perhatikan hari yang kosong atau berulang."],
    ["Kembali", "Cocokkan dokumen", "Bandingkan dengan PDF jadwal pada paket dan pastikan jumlah hari konsisten sebelum dibagikan."],
  ],
  "users/create": userForm,
  "users/:id/edit": [
    ["Nama Lengkap", "Koreksi identitas", "Cocokkan email dan nama akun terlebih dahulu. Data paspor tiap anggota diperbaiki melalui detail jamaah."],
    ["Role", "Periksa perubahan hak akses", "Mengubah role memengaruhi menu yang dapat diakses. Jangan gunakan perubahan role untuk memindahkan paket."],
    ["Simpan", "Periksa hasil", "Simpan satu kali lalu buka kembali detail untuk memeriksa role dan status aktif."],
  ],
  users: [
    ["Daftar User", "Cari sebelum membuat akun", "Gunakan email pemilik akun. Satu login dapat dipakai satu keluarga, sehingga daftar ini bukan daftar semua peserta."],
    ["Semua Role", "Batasi menurut peran", "Pilih Jamaah untuk akun peserta, Agen untuk mitra, atau Staff untuk tim internal. Gabungkan dengan status akun."],
    ["Tambah User", "Buat akun", "Pilih Tambah User dan buka Panduan pada formulir untuk langkah pendaftaran individu atau keluarga."],
    ["Aksi", "Periksa akses pengguna", "Buka detail sebelum mengubah status atau role. Gunakan data fiktif, jangan ubah akses admin demo bersama."],
  ],
  "users/:id": [
    ["Detail User", "Periksa identitas akun", "Cek email, nomor dan peran. Status akun mengatur login, bukan status pembayaran."],
    ["Data Jamaah", "Lihat data terkait", "Periksa data jamaah atau agen sesuai peran. Untuk pembayaran gunakan booking peserta yang tepat."],
    ["Edit", "Pisahkan perubahan", "Gunakan Edit untuk akun. Perubahan kamar atau paspor dilakukan di modul Jamaah."],
  ],
  "jamaah/create": [
    ["Buat Akun Baru", "Tentukan sumber peserta", "Buat akun jika belum terdaftar. Jika sudah ada, pilih User Existing agar tidak menggandakan email."],
    ["Paket", "Tentukan keberangkatan", "Cocokkan tanggal, sumber mitra dan jenis paket. Pastikan harga sesuai dengan program."],
    ["Kamar Makkah", "Periksa dua kota", "Pilih kamar Makkah dan Madinah. Pastikan tipe sesuai jumlah peserta dan cek harga per orang sebelum menyimpan."],
  ],
  "jamaah/:id/edit": [
    ["Biodata", "Cek identitas", "Salin nama sesuai paspor dan periksa tanggal lahir. Pastikan nomor booking milik anggota yang sedang diedit."],
    ["Alamat", "Lengkapi kontak", "Cek alamat dan kontak darurat. Gunakan data fiktif pada demo."],
    ["Paket", "Periksa keberangkatan", "Jika mengganti paket, periksa kembali pilihan hotel, kamar dan agen karena bisa berbeda dari program lama."],
    ["Harga", "Rekonsiliasi harga", "Periksa potongan dan harga akhir. Cocokkan pembayaran terdahulu dan sisa tagihan setelah menyimpan."],
  ],
  "financial-documents": [
    ["Invoice", "Pilih jenis dokumen", "Invoice untuk menagih, Kwitansi untuk uang yang sudah diterima. Gunakan referensi invoice yang ada bila pembayaran berkaitan dengan tagihan lama."],
    ["Sumber data", "Tentukan sumber", "Pilih sumber sesuai jenis layanan. Pastikan nama pelanggan, program dan jumlah peserta benar sebelum mengisi nominal."],
    ["Rincian harga paket", "Hitung per baris", "Contoh: 2 peserta Quad x Rp29 juta dan 1 Triple x Rp31 juta menghasilkan total Rp89 juta. Pisahkan tarif berbeda ke baris baru."],
    ["Sudah dibayar sebelumnya", "Pisahkan pembayaran lama", "Masukkan hanya uang yang diterima sebelum transaksi ini. Untuk pembayaran pertama isi nol, meskipun sudah menerima transfer hari ini."],
    ["Ditagih sekarang", "Tentukan nilai tagihan", "Pada Invoice, nilai yang diminta sekarang bisa berupa DP atau sisa pelunasan. Jangan menganggap nominal tagihan sebagai pembayaran yang telah diterima."],
    ["Kwitansi", "Catat uang masuk", "Pada Kwitansi isi nominal transfer saat ini, nama pembayar dan metode. Contoh: total Rp15 juta, sebelumnya nol, diterima Rp15 juta, maka sisa nol."],
    ["Pilih rekening", "Periksa tujuan pembayaran", "Cocokkan rekening dengan bank dan nama pemilik. Untuk demo gunakan data simulasi, jangan mengirim instruksi transfer."],
    ["Pratinjau data", "Periksa sebelum terbit", "Bandingkan total, pembayaran lama, nominal baru dan sisa. Pilih Periksa Dokumen lalu cek PDF A4 sebelum menerbitkan."],
    ["Pengesahan dokumen", "Periksa penandatangan", "Pastikan nama penandatangan benar. Jangan unggah tanda tangan asli ke demo."],
    ["Dokumen diterbitkan", "Cari dan cetak ulang", "Cari arsip lebih dulu agar nomor tidak ganda. Pilih PDF atau Cetak. Batalkan hanya jika dokumen memang salah, bukan untuk menutup pratinjau."],
  ],
  transactions: [
    ["Data Transaksi", "Temukan transaksi", "Cari dengan nomor invoice atau nama. Cocokkan paket dan nomor dokumen, terutama bila satu pelanggan pernah berangkat beberapa kali."],
    ["Semua Status", "Pisahkan status", "Pilih Menunggu untuk memeriksa transaksi baru atau Cicilan untuk mencari sisa pelunasan. Jangan menghitung transaksi dibatalkan sebagai penerimaan."],
    ["Total Tagihan", "Baca nilai transaksi", "Kurangi Total Tagihan dengan Telah Dibayar. Buka detail untuk mengecek waktu, metode dan sisa pelunasan."],
    ["Aksi", "Periksa sebelum menerima", "Cocokkan bukti dan nominal terlebih dahulu. Jangan menerima pembayaran yang sudah dicatat. Gunakan contoh saja di demo."],
    ["No. Invoice", "Pilih dokumen", "Buka detail lalu pilih Invoice PDF untuk tagihan atau Kwitansi PDF untuk penerimaan. Cocokkan jumlah dengan transaksi sebelum mencetak."],
  ],
  reports: [
    ["Total Pendapatan", "Baca pendapatan", "Periksa periode yang ditampilkan. Bandingkan dengan transaksi terverifikasi, bukan seluruh harga booking."],
    ["Total Transaksi", "Bedakan transaksi dan orang", "Satu pembayaran keluarga dapat mencakup beberapa peserta. Jumlah transaksi bukan jumlah kursi terjual."],
    ["Pendapatan Rata-rata", "Pahami rata-rata", "Nilai ini per transaksi. Gunakan sebagai pembanding ukuran transaksi, bukan sebagai harga per orang."],
    ["Pertumbuhan Pengguna & Booking", "Bandingkan tren", "Lihat kapan akun bertambah dan kapan booking meningkat. Jika selisih besar, periksa tindak lanjut calon jamaah."],
    ["Pendapatan per Paket", "Bandingkan program", "Lihat paket dengan nilai terbesar. Angka pendapatan belum menunjukkan laba karena biaya layanan perlu dihitung terpisah."],
  ],
  prospects: [
    ["Calon Jamaah", "Cari peminat", "Gunakan nama, email, nomor WhatsApp atau sumber. Periksa riwayat yang sudah ada sebelum membuat kontak baru."],
    ["Status", "Tentukan prioritas", "Saring berdasarkan status dan lihat paket terakhir. Cocokkan tanggal masuk agar peminat lama tidak terlewat."],
    ["Paket Terakhir", "Siapkan penawaran", "Periksa apakah paket masih tersedia. Siapkan alternatif tanggal atau kamar bila kuota penuh."],
    ["Detail", "Catat percakapan", "Buka Detail untuk mencatat respons, rencana tindak lanjut atau mengubah peminat menjadi peserta. Jangan hubungi nomor asli dalam demo."],
  ],
  "prospects/:id": [
    ["Paket Diminati", "Cek minat terbaru", "Cocokkan tanggal, pilihan program dan kebutuhan kamar sebelum menindaklanjuti."],
    ["Timeline Follow Up", "Baca riwayat", "Lihat catatan terakhir agar tim tidak menanyakan informasi yang sudah diberikan."],
    ["Tambah Follow Up", "Catat hasil", "Pilih status dan catat kebutuhan spesifik, misalnya empat peserta, Quad, rencana Februari. Simpan lalu cek timeline."],
    ["Convert ke Jamaah", "Lanjutkan pendaftaran", "Lakukan konversi hanya setelah peserta setuju. Pilih paket dan periksa data di daftar Jamaah sebelum mencatat DP."],
  ],
  pendataan: [
    ["Pendataan Jamaah", "Cocokkan peserta", "Cari data peserta yang sedang diperiksa dan cocokkan program serta nomor booking."],
    ["Kelengkapan", "Cari kekurangan", "Gunakan indikator untuk menentukan prioritas pemeriksaan. Profil lengkap tidak otomatis berarti semua tagihan lunas."],
    ["Detail", "Periksa rincian", "Buka Detail untuk memeriksa isian. Setelah pembaruan gunakan Muat ulang agar daftar menampilkan kondisi terbaru."],
  ],
  reminders: [
    ["Jamaah", "Tentukan penerima", "Pilih Jamaah untuk kebutuhan perjalanan atau Agen untuk kelengkapan mitra. Cari dengan nama atau nomor booking."],
    ["Urgent", "Mulai dari tenggat terdekat", "Gunakan filter mendesak untuk memeriksa kebutuhan tujuh hari ke depan. Cocokkan deadline di baris peserta."],
    ["Dokumen", "Pilih masalah", "Pisahkan kekurangan dokumen, pembayaran pending dan profil. Periksa detail sebelum meminta peserta mengirim ulang data."],
    ["Aksi", "Tinjau pesan", "Pilih template sesuai masalah dan sesuaikan judul serta pesan. Jangan mengirim notifikasi atau WhatsApp ke kontak nyata dari demo."],
  ],
  calendar: [
    ["Kalender", "Pilih periode", "Periksa bulan dan tanggal terlebih dahulu. Bedakan tanggal keberangkatan, tenggat dan acara internal."],
    ["Semua Tipe", "Saring agenda", "Pilih Jadwal Paket, Manasik atau Meeting untuk fokus pada kegiatan sejenis. Gunakan Reset Filter untuk menampilkan semuanya."],
    ["Tambah Event", "Rencanakan kegiatan", "Beri judul yang memuat program dan kelompok, misalnya Manasik Keluarga Februari. Periksa waktu sebelum menyimpan."],
    ["Semua Event", "Cek benturan", "Bandingkan agenda baru dengan acara lain di hari yang sama. Jangan membuat acara kedua untuk mengoreksi jadwal lama."],
  ],
  agen: [
    ["Menunggu Approval", "Prioritaskan pendaftar", "Lihat agen yang menunggu keputusan. Bedakan kelengkapan profil dari persetujuan kerja sama."],
    ["Semua Bintang", "Saring level", "Pilih level dan status, lalu cari berdasarkan nama atau email. Gunakan Detail untuk memeriksa agen yang benar."],
    ["Tambah Agen", "Daftarkan mitra", "Gunakan kontak unik dan periksa data sebelum menyimpan. Untuk banyak mitra gunakan template Import Excel dan uji beberapa baris dulu."],
    ["Status Approval", "Tinjau permintaan", "Periksa berkas sebelum menyetujui. Jika ditolak, jelaskan bagian yang perlu diperbaiki agar agen bisa melengkapinya."],
  ],
  "agen/:id": [
    ["Verifikasi Data Agen", "Cocokkan mitra", "Pastikan data pribadi dan informasi kontak sesuai sebelum mengambil keputusan."],
    ["Dokumen", "Periksa lampiran", "Pastikan dokumen milik agen tersebut dan terbaca. Gunakan lampiran simulasi saja."],
    ["Status", "Catat keputusan", "Setujui jika lengkap. Jika menolak, isi alasan yang dapat ditindaklanjuti, misalnya foto belum terbaca."],
  ],
  "agen/:id/edit": [
    ["Nama Lengkap", "Periksa pemilik akun", "Cocokkan nama dan email untuk menghindari perubahan pada mitra dengan nama serupa."],
    ["Alamat", "Koreksi profil", "Perbarui bagian yang salah saja. Jangan memakai data rekening atau identitas asli untuk latihan."],
    ["Simpan", "Tinjau kembali", "Kembali ke detail agen. Periksa kelengkapan profil dan status persetujuan secara terpisah."],
  ],
  staff: [
    ["Filter Staff", "Cari anggota tim", "Cari berdasarkan email atau telepon sebelum menambah orang baru. Gunakan status untuk melihat akun aktif dan nonaktif."],
    ["Login 30 Hari", "Periksa pemakaian", "Bandingkan jumlah staf aktif dan staf yang login dalam 30 hari. Akun aktif belum tentu sedang dipakai."],
    ["Daftar Staff", "Kelola akses", "Pilih staf untuk melihat detail dan waktu aktivitas. Jangan menonaktifkan akun bersama saat demo berlangsung."],
  ],
  "staff/create": staff, "staff/:id/edit": staff,
  "staff/:id": [
    ["Informasi Waktu", "Tinjau aktivitas", "Cek waktu pendaftaran dan login terakhir. Cocokkan identitas sebelum mengubah akses."],
    ["Aksi Cepat", "Kelola profil", "Gunakan edit untuk memperbaiki kontak. Periksa status di daftar setelah pembaruan."],
  ],
  "content/articles": [
    ["Artikel", "Cari tulisan", "Periksa judul dan status artikel yang ada agar topik tidak terbit dua kali."],
    ["Tambah Artikel", "Susun tulisan", "Gunakan editor untuk judul, ringkasan, foto dan isi. Pilih Hubungkan ke untuk menjelaskan layanan tertentu."],
    ["Status", "Bedakan draft dan tayang", "Gunakan Draft selama revisi. Periksa tautan, gambar dan layanan yang dipilih sebelum menerbitkan."],
  ],
  "content/articles/create": article, "content/articles/edit/:id": article,
  "content/faqs": [
    ["Filter Kategori", "Temukan kelompok pertanyaan", "Pilih kategori yang sesuai, misalnya Paspor. Cek apakah pertanyaan serupa sudah ada."],
    ["Tambah FAQ", "Tulis jawaban", "Gunakan satu pertanyaan per entri. Beri langkah konkret dan tautan lengkap bila perlu."],
    ["Daftar FAQ", "Atur penayangan", "Periksa kategori, urutan dan status aktif. Nonaktifkan jawaban yang perlu ditinjau tanpa menghapus isinya."],
  ],
  "content/gallery": [
    ["Daftar Gallery", "Periksa foto", "Cek apakah dokumentasi kegiatan sudah ada sebelum mengunggah ulang."],
    ["Tambah", "Unggah dokumentasi", "Pilih gambar contoh, beri judul pendek dan masukkan tanggal kegiatan. Jangan unggah foto identitas atau dokumen."],
    ["Tanggal", "Periksa urutan", "Tanggal terbaru tampil lebih dahulu. Jika urutan keliru, perbaiki tanggal alih-alih mengunggah duplikat."],
  ],
  "content/hero-slides": [
    ["Paket yang dipromosikan", "Hubungkan paket", "Pilih keberangkatan yang tepat. Periksa kembali program dan tanggal agar tombol menuju paket yang sesuai."],
    ["Judul promo", "Isi materi", "Beri nama slide yang singkat. Kosongkan judul jika ingin mengikuti nama paket. Hindari mengulang informasi gambar."],
    ["Harga promo", "Periksa penawaran", "Cocokkan harga dengan tarif paket dan tipe kamar. Masukkan harga coret hanya jika memang ada potongan."],
    ["Teks tombol", "Tinjau ajakan", "Gunakan tindakan yang jelas, misalnya Lihat Paket. Pastikan gambar terbaca pada layar kecil."],
  ],
  "content/promotional-popups": [
    ["Judul internal", "Beri nama kampanye", "Gunakan nama yang mudah dicari tim. Bedakan judul internal dan teks alternatif gambar."],
    ["Gambar popup", "Siapkan penawaran", "Pilih gambar yang mudah dibaca. Isi teks alternatif yang menjelaskan inti promo."],
    ["Link tujuan", "Arahkan ke paket", "Gunakan tautan yang sesuai dengan poster dan pastikan tanggal serta harga sama."],
    ["Mulai tayang", "Atur jadwal", "Pilih awal, akhir dan jeda tampil dalam detik. Cek daftar popup agar periode promosi tidak bertumpuk."],
  ],
  "content/testimonials": [
    ["Daftar Testimonial", "Periksa izin", "Gunakan contoh fiktif di demo. Publikasi nyata memerlukan izin pemilik nama, foto dan ulasan."],
    ["Rating", "Masukkan ulasan", "Cocokkan nama, peran, rating dan pesan. Jangan mengubah maksud pemberi ulasan."],
    ["Urutan", "Kelola tampilan", "Sesuaikan urutan dan status aktif. Periksa isi sebelum mengaktifkan."],
  ],
  "content/website": [
    ["Konten Website", "Pilih bagian", "Identifikasi bagian halaman yang akan diubah. Catat isi lama agar mudah dipulihkan."],
    ["Tambah", "Lengkapi materi", "Buat entri hanya untuk materi baru. Perbaiki entri yang ada bila hanya mengubah teks atau gambar."],
    ["Lihat halaman", "Tinjau hasil", "Periksa teks dan tujuan tautan. Website utama SQ tidak menampilkan perubahan dari database demo."],
  ],
  "settings/company": [
    ["Info Dasar", "Identitas perusahaan", "Periksa nama, tagline, logo dan izin. Jangan memasukkan nomor legalitas asli ke demo."],
    ["Kontak", "Saluran resmi", "Bedakan kontak layanan dan alamat kantor. Gunakan nomor dan email simulasi."],
    ["Sosial Media", "Isi tautan lengkap", "Cek tujuan setiap akun. Hindari tautan pribadi atau akun milik mitra."],
    ["Tentang", "Susun profil", "Jelaskan layanan dan pendampingan yang benar-benar tersedia. Cek kembali ejaan nama perusahaan."],
    ["Brand", "Periksa tampilan", "Sesuaikan identitas visual, periksa kontras dan simpan. Pengaturan di sini tidak mengubah dashboard produksi."],
  ],
  profile: [
    ["Profil Saya", "Kenali akun aktif", "Profil menunjukkan akun yang sedang login, bukan peserta yang sedang dikelola. Gunakan menu Jamaah untuk data peserta."],
    ["Email", "Jaga akses demo", "Jangan mengganti identitas atau password akun bersama. Keluar setelah selesai terutama pada perangkat bersama."],
  ],
  "profile/account": [
    ["Keamanan Akun", "Jangan ubah akun demo", "Halaman ini untuk pemilik akun. Email dan perubahan password tidak perlu dicoba dengan akses demo bersama."],
    ["Kode OTP", "Pahami proses verifikasi", "Kode verifikasi bersifat pribadi. Pengiriman email demo dinonaktifkan, jadi jangan meminta kode berulang kali."],
  ],
};

for (const [slug, [name, field, info, detail]] of Object.entries(master)) {
  const route = "master/" + slug;
  pageGuides[route] = [
    ["Daftar", "Cari " + name, "Periksa nama atau kode sebelum menambah data. Satu entri master bisa digunakan berulang kali."],
    ["Tambah", "Siapkan data", info],
    ["Status", "Periksa pemakaian", detail + " Periksa keterkaitan data sebelum menonaktifkan atau menghapus."],
  ];
  const form: Guide = [
    [field, "Isi identitas " + name, info],
    ["Deskripsi Publik", "Lengkapi rincian", detail],
    ["Simpan", "Cek hasil simpan", "Periksa kembali di daftar master sebelum menggunakannya. Hindari membuat entri baru jika hanya memperbaiki satu kolom."],
  ];
  pageGuides[route + "/create"] = form;
  pageGuides[route + (slug === "agent-levels" ? "/:id/edit" : "/edit/:id")] = form;
}
for (const [slug, field, instruction] of [
  ["periods", "Nama Periode", "Cocokkan tanggal mulai, selesai dan durasi. Periksa rentang yang sudah ada agar tidak tumpang tindih."],
  ["agent-requirements", "Persyaratan", "Gunakan satu persyaratan per entri agar calon agen bisa memeriksanya satu per satu."],
  ["agent-purposes", "Tujuan", "Buat pilihan tujuan bergabung yang berbeda dan periksa slug yang dihasilkan."],
]) {
  pageGuides["master/" + slug] = [
    ["Tambah", "Periksa daftar", "Cari entri yang sudah ada terlebih dahulu. Gunakan edit untuk koreksi dan tambah untuk data baru."],
    [field, "Isi formulir", instruction],
    ["Status", "Tinjau hasil", "Simpan lalu cek status aktif. Gunakan nonaktif jika entri lama tidak lagi ditawarkan tetapi masih diperlukan untuk riwayat."],
  ];
}
