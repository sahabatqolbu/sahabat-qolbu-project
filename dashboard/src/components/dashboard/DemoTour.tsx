"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { CircleHelp } from "lucide-react";
import type { Driver } from "driver.js";
import { usePathname } from "next/navigation";
import { pageGuides, type Guide } from "./demo-guides";
import { Button } from "@/components/ui/button";
import "driver.js/dist/driver.css";
import "./demo-tour.css";

const guides: Record<string, Guide> = {
  ...pageGuides,
  home: [
    ["home", "Mulai tur dashboard", "Ikuti alur dari memilih paket sampai mencatat pembayaran. Gunakan data contoh saja, tanpa KTP, paspor, atau bukti transfer asli."],
    ["/admin/users", "Akun dan peserta berbeda", "Total User menghitung akun login, termasuk staf. Satu akun keluarga dapat mewakili beberapa peserta. Buka daftar Jamaah untuk mengecek peserta per booking."],
    ["/admin/packages", "Cek ketersediaan paket", "Angka pertama menunjukkan paket aktif. Buka kartu ini untuk melihat jadwal, harga, dan sisa kursi."],
    ["new-trip", "Siapkan keberangkatan", "Gunakan Tambah Paket untuk membuat perjalanan baru. Untuk latihan pertama, gunakan saja paket contoh yang sudah tersedia."],
    ["new-user", "Daftarkan jamaah", "Pilih peran Jamaah, lalu tentukan paket dan tipe kamar. Untuk keluarga, gunakan satu akun perwakilan dan tambahkan data tiap anggota."],
    ["/admin/agen", "Pantau mitra", "Periksa jumlah agen yang menunggu persetujuan. Buka daftar agen dan tinjau kelengkapan profil sebelum menyetujui pendaftaran."],
    ["Calon Jamaah", "Tindak lanjuti peminat", "Buka Calon Jamaah untuk mencatat paket yang diminati dan hasil percakapan. Saat peserta siap mendaftar, konversi dari detailnya agar tidak membuat akun ganda."],
    ["/admin/jamaah", "Coba cek pembayaran", "Setelah tur selesai, buka Total Jamaah. Cari Faris Demo, lalu pilih menu tiga titik dan Lihat Detail. Di sana ada panduan pembayaran dan dokumen."],
    ["Invoice & Kwitansi", "Tagihan atau tanda terima?", "Invoice meminta pembayaran, sedangkan kwitansi mencatat uang yang diterima. Periksa transaksi sebelum mencetak dokumen. Jangan gunakan PDF demo untuk tagihan asli."],
    ["Pengingat", "Susun prioritas hari ini", "Cek pengingat untuk menemukan peserta yang mendekati tenggat. Pisahkan dokumen yang belum lengkap dari tagihan yang belum lunas."],
    ["Kalender", "Siapkan keberangkatan", "Buka kalender untuk membandingkan jadwal paket dan kegiatan seperti manasik. Gunakan filter tipe saat satu bulan berisi banyak acara."],
    ["Laporan", "Cek hasil operasional", "Buka laporan untuk membandingkan transaksi dan pendapatan per paket. Jumlah booking tidak sama dengan jumlah pembayaran yang sudah terverifikasi."],
    ["home", "Panduan bisa diulang", "Klik Panduan di halaman paket, daftar jamaah, atau detail jamaah untuk melihat langkah khusus di halaman tersebut."],
  ],
  packages: [
    ["package-search", "Temukan paket", "Cari berdasarkan kode atau nama. Coba ketik Keluarga untuk melihat contoh paket 9 hari."],
    ["package-add", "Pilih jenis paket", "Pilih Paket Detail untuk mengisi harga kamar, hotel, dan maskapai. Gunakan daftar jadwal jika hanya ingin menampilkan pilihan keberangkatan."],
    ["Semua Tipe", "Bandingkan program sejenis", "Pilih tipe paket, lalu cari nama atau kode. Jika hasil kosong, hapus pencarian dan kembalikan tipe ke Semua Tipe."],
    ["Seat", "Baca kuota", "Bandingkan kapasitas dengan kursi terisi sebelum menawarkan tempat. Periksa juga status pendaftaran karena paket bisa ditutup meski kursi tersisa."],
    ["Harga", "Cek tarif sebelum menjawab", "Buka Lihat Detail dari menu Aksi untuk membandingkan harga per orang. Konfirmasi jenis kamar dan pilihan hotel sebelum menyebut harga."],
    ["Aksi", "Edit tanpa membuat duplikat", "Di baris yang sesuai pilih titik tiga, lalu Edit Paket. Cocokkan tanggal dan kode dulu, terutama bila nama program berulang setiap bulan."],
    ["Status", "Tutup atau buka pendaftaran", "Di menu Aksi, gunakan Sold Out bila kuota habis atau Close jika pendaftaran dihentikan. Reset ke Otomatis mengembalikan aturan tanggal dan kuota."],
    ["Atur urutan", "Prioritaskan paket", "Sematkan paket lewat menu Aksi, lalu gunakan Atur urutan untuk menentukan posisi. Sematan tidak membuka paket yang sudah ditutup."],
    ["Export", "Ambil rekap paket", "Gunakan Export untuk memeriksa daftar di spreadsheet. Untuk mengubah informasi, tetap gunakan Edit Paket di dashboard."],
    ["packages", "Lanjut ke jamaah", "Setelah paket siap, buka menu Jamaah dan pilih Tambah Jamaah untuk menghubungkan peserta dengan paket."],
  ],
  jamaah: [
    ["jamaah-add", "Tambah peserta baru", "Gunakan Tambah Jamaah untuk membuat akun. Pilih peran Jamaah, bukan Calon Jamaah, jika peserta sudah memilih paket."],
    ["Import Excel", "Masukkan banyak peserta", "Unduh template di dialog Import Excel. Pertahankan judul kolom, isi satu baris per peserta dan coba beberapa data fiktif dulu. Cek hasil sebelum mengimpor ulang."],
    ["jamaah-search", "Cari peserta", "Masukkan nama atau nomor booking. Untuk latihan, cari Faris Demo yang sudah membayar sebagian biaya perjalanan."],
    ["Cicilan", "Bedakan status bayar", "Belum Bayar berarti belum ada pembayaran tercatat. Cicilan berarti sebagian telah dibayar. Lunas berarti tidak ada sisa tagihan, bukan berarti dokumen lengkap."],
    ["Total Outstanding", "Baca sisa tagihan", "Outstanding adalah nominal yang belum dibayar. Contoh: dari Rp29,9 juta dengan pembayaran Rp15 juta, sisanya Rp14,9 juta."],
    ["Filter Lanjutan", "Cari peserta per keberangkatan", "Buka filter lanjutan, pilih paket, agen, atau status registrasi. Gunakan Reset Filter untuk kembali melihat daftar tanpa batasan tersebut."],
    ["Status Registrasi", "Tentukan langkah berikutnya", "Pending Dokumen perlu pemeriksaan berkas. Pending Bayar perlu pengecekan pembayaran. Verified dan Approved adalah tahapan registrasi, bukan bukti pelunasan."],
    ["jamaah-menu", "Perbarui data peserta", "Gunakan Edit Data untuk memperbaiki biodata atau pilihan kamar. Jangan hapus peserta untuk membetulkan salah ketik karena sudah bisa ada riwayat pembayaran."],
    ["jamaah-menu", "Buka rincian", "Pilih Lihat Detail pada baris peserta yang sesuai. Di halaman berikutnya, klik Panduan untuk mempelajari cara mencatat pembayaran."],
  ],
  detail: [
    ["biodata", "Periksa identitas", "Cocokkan nama dan nomor booking sebelum mengubah data. Gunakan identitas fiktif selama demo."],
    ["Data Akun", "Akun keluarga", "Email dan telepon dapat merujuk ke perwakilan. Cocokkan nama anggota dan booking setiap kali berpindah peserta agar tidak mengedit orang yang salah."],
    ["Data Paspor", "Cek paspor", "Periksa ejaan nama, nomor, tanggal terbit dan masa berlaku. Mengubah biodata tidak menggantikan unggahan berkas pada tab Dokumen."],
    ["paket", "Pastikan tagihan benar", "Cek paket, tipe kamar, dan harga akhir. Pastikan paket sudah dipilih sebelum mencatat pembayaran."],
    ["paket", "Ganti kamar atau program", "Di tab Paket pilih Edit. Pilih keberangkatan terlebih dahulu, kemudian opsi dan tipe kamar Makkah serta Madinah. Periksa ulang harga sebelum menyimpan."],
    ["paket", "Hitung sisa yang benar", "Gunakan harga akhir setelah potongan. Contoh: harga Rp29,9 juta dikurangi pembayaran Rp15 juta menyisakan Rp14,9 juta. Jangan masukkan cicilan sebagai diskon."],
    ["pembayaran", "Catat pembayaran", "Buka tab ini dan pilih Tambah Pembayaran. Masukkan jumlah yang baru diterima, bukan total harga paket. Periksa bukti dan nominal sebelum verifikasi."],
    ["pembayaran", "Satu transfer untuk keluarga", "Periksa siapa saja yang ditagih dan harga tiap anggota. Untuk satu transfer keluarga, cek alokasi totalnya. Jangan catat seluruh nilai transfer pada setiap anggota."],
    ["pembayaran", "Cek bukti transfer", "Cocokkan penyetor, rekening, tanggal dan nominal dengan baris riwayat. Jika berkas keliru, ganti bukti pada pembayaran tersebut, bukan membuat pembayaran baru."],
    ["pembayaran", "Verifikasi atau tolak", "Verifikasi hanya setelah nominal cocok. Jika bukti tidak jelas, pilih Tolak dan beri alasan spesifik. Periksa kembali saldo setelah perubahan."],
    ["pembayaran", "Terbitkan dokumen pembayaran", "Gunakan invoice untuk menagih, dan tombol Kwitansi pada pembayaran terverifikasi sebagai tanda terima. Cek nominal transaksi yang dipilih sebelum mencetak."],
    ["dokumen", "Lengkapi dokumen", "Pilih Upload Dokumen pada jenis dokumen yang sesuai. Untuk simulasi, gunakan berkas contoh tanpa data pribadi."],
    ["dokumen", "Periksa sebelum menyetujui", "Buka tiap berkas dan pastikan sesuai jenis serta pemiliknya. Gunakan Ganti Dokumen untuk revisi. Periksa status registrasi dan pembayaran sebelum menyetujui peserta."],
  ],
};

export function PageTour() {
  const path = usePathname();
  const page = path.replace(/^\/(admin\/)?/, "").replace(/\/\d+(?=\/|$)/g, "/:id")
    .replace(/^jamaah\/[^/]+\/edit$/, "jamaah/:id/edit");
  return Object.hasOwn(pageGuides, page) ? <DemoTour key={path} page={page} /> : null;
}

const positionKey = "demo:tour:position";

function place(button: HTMLButtonElement, x: number, y: number) {
  const left = Math.max(12, Math.min(x, document.documentElement.clientWidth - button.offsetWidth - 12));
  const bottom = window.innerWidth < 768 ? 88 : 12;
  const top = Math.max(12, Math.min(y, window.innerHeight - button.offsetHeight - bottom));
  button.style.left = left + "px";
  button.style.top = top + "px";
  return { left, top };
}

export function DemoTour({ page, ready = true }: { page: keyof typeof guides; ready?: boolean }) {
  const active = useRef<Driver | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; left: number; top: number } | null>(null);
  const moved = useRef(false);

  useEffect(() => {
    const el = button.current;
    if (!el) return;
    function restore() {
      try {
        const pos = JSON.parse(localStorage.getItem(positionKey) || "null");
        if (el && Number.isFinite(pos?.left) && Number.isFinite(pos?.top)) place(el, pos.left, pos.top);
      } catch { /* Keep the default position when storage is unavailable. */ }
    }
    restore();
    window.addEventListener("resize", restore);
    return () => window.removeEventListener("resize", restore);
  }, []);

  function move(event: PointerEvent<HTMLButtonElement>) {
    const origin = drag.current;
    if (!origin || event.pointerId !== origin.id) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (!moved.current && Math.hypot(dx, dy) < 6) return;
    moved.current = true;
    return place(event.currentTarget, origin.left + dx, origin.top + dy);
  }

  async function start() {
    const { driver } = await import("driver.js");
    if (!button.current || drag.current || active.current?.isActive()) return;
    const targets = Array.from(document.querySelectorAll<HTMLElement>(
      'main label, main button, main th, main [data-slot="card-title"], main h1, main h2, main h3, main p, main a, aside a'
    )).filter(el => el.getClientRects().length);
    const labels = targets.map(el => el.textContent?.replace(/\s+/g, " ").trim().replace(/\s*\*$/, ""));
    const steps = guides[page].map(([id, title, description]) => {
      const anchor = document.querySelector<HTMLElement>(`[data-guide="${CSS.escape(id)}"]`);
      // Closed tabs, empty tables and collapsed menus still need their instructions.
      const element = anchor?.getClientRects().length ? anchor :
        targets[labels.indexOf(id)] ?? targets[labels.findIndex(label => label?.startsWith(id + " "))];
      return { element, popover: { title, description } };
    });
    if (!steps.length) return;
    active.current = driver({
      steps, showProgress: true, progressText: "{{current}} / {{total}}",
      nextBtnText: "Lanjut", prevBtnText: "Kembali", doneBtnText: "Selesai",
      closeBtnLabel: "Tutup panduan", disableActiveInteraction: true,
      animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      popoverClass: "demo-guide", stageRadius: 10, stagePadding: 5,
      overlayColor: "#061932", overlayOpacity: 0.68,
      onPopoverRender({ description }, { driver: tour, index }) {
        description.parentElement?.querySelector("select")?.remove();
        const jump = document.createElement("select");
        jump.setAttribute("aria-label", "Pilih langkah panduan");
        steps.forEach(({ popover }, i) => jump.add(new Option(`${i + 1}. ${popover.title}`, String(i))));
        jump.selectedIndex = index ?? 0;
        jump.onchange = () => tour.moveTo(jump.selectedIndex);
        jump.onkeydown = e => { if (e.key !== "Escape") e.stopPropagation(); };
        description.after(jump);
      },
    });
    active.current.drive();
    if (page === "home") {
      try { localStorage.setItem("demo:tour:v1", "seen"); } catch { /* private browsing */ }
    }
  }

  useEffect(() => {
    if (!ready || location.hostname !== "demotravelumroh.hammad.studio") return;
    let timer: number | undefined;
    try {
      if (page === "home" && !localStorage.getItem("demo:tour:v1")) {
        timer = window.setTimeout(() => {
          if (!drag.current && !moved.current) button.current?.click();
        }, 650);
      }
    } catch { /* Manual tour remains available. */ }
    return () => {
      window.clearTimeout(timer);
      active.current?.destroy();
    };
  }, [page, ready]);

  if (process.env.NEXT_PUBLIC_API_URL !== "https://demotravelumroh.hammad.studio/api") return null;
  return (
    <Button ref={button} type="button" data-guide={page} disabled={!ready}
      title="Klik untuk membuka panduan atau geser untuk memindahkan"
      className="demo-launcher fixed z-40 h-12 gap-2 rounded-full bg-[#10355d] px-5 text-white hover:bg-[#184a7d] touch-none select-none cursor-grab active:cursor-grabbing"
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        const el = event.currentTarget;
        el.setPointerCapture(event.pointerId);
        moved.current = false;
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, left: el.offsetLeft, top: el.offsetTop };
      }}
      onPointerMove={move}
      onPointerUp={event => {
        const pos = move(event);
        if (pos) {
          try { localStorage.setItem(positionKey, JSON.stringify(pos)); } catch { /* Session only. */ }
        }
      }}
      onLostPointerCapture={event => {
        if (event.pointerId === drag.current?.id) drag.current = null;
      }}
      onClick={event => {
        if (!moved.current || event.detail === 0) void start();
      }}>
      <CircleHelp className="size-5 text-amber-300" /> Panduan
    </Button>
  );
}
