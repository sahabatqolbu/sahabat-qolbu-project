"use client";

import { useEffect, useRef } from "react";
import { CircleHelp } from "lucide-react";
import type { Driver } from "driver.js";
import { Button } from "@/components/ui/button";
import "driver.js/dist/driver.css";
import "./demo-tour.css";

const guides = {
  home: [
    ["home", "Mulai tur dashboard", "Ikuti alur dari memilih paket sampai mencatat pembayaran. Gunakan data contoh saja, tanpa KTP, paspor, atau bukti transfer asli."],
    ["/admin/packages", "Cek ketersediaan paket", "Angka pertama menunjukkan paket aktif. Buka kartu ini untuk melihat jadwal, harga, dan sisa kursi."],
    ["new-trip", "Siapkan keberangkatan", "Gunakan Tambah Paket untuk membuat perjalanan baru. Untuk latihan pertama, gunakan saja paket contoh yang sudah tersedia."],
    ["new-user", "Daftarkan jamaah", "Pilih peran Jamaah, lalu tentukan paket dan tipe kamar. Untuk keluarga, gunakan satu akun perwakilan dan tambahkan data tiap anggota."],
    ["/admin/jamaah", "Coba cek pembayaran", "Setelah tur selesai, buka Total Jamaah. Cari Faris Demo, lalu pilih menu tiga titik dan Lihat Detail. Di sana ada panduan pembayaran dan dokumen."],
    ["home", "Panduan bisa diulang", "Klik Panduan di halaman paket, daftar jamaah, atau detail jamaah untuk melihat langkah khusus di halaman tersebut."],
  ],
  packages: [
    ["package-search", "Temukan paket", "Cari berdasarkan kode atau nama. Coba ketik Keluarga untuk melihat contoh paket 9 hari."],
    ["package-add", "Pilih jenis paket", "Pilih Paket Detail untuk mengisi harga kamar, hotel, dan maskapai. Gunakan daftar jadwal jika hanya ingin menampilkan pilihan keberangkatan."],
    ["packages", "Lanjut ke jamaah", "Setelah paket siap, buka menu Jamaah dan pilih Tambah Jamaah untuk menghubungkan peserta dengan paket."],
  ],
  jamaah: [
    ["jamaah-add", "Tambah peserta baru", "Gunakan Tambah Jamaah untuk membuat akun. Pilih peran Jamaah, bukan Calon Jamaah, jika peserta sudah memilih paket."],
    ["jamaah-search", "Cari peserta", "Masukkan nama atau nomor booking. Untuk latihan, cari Faris Demo yang sudah membayar sebagian biaya perjalanan."],
    ["jamaah-menu", "Buka rincian", "Pilih Lihat Detail pada baris peserta yang sesuai. Di halaman berikutnya, klik Panduan untuk mempelajari cara mencatat pembayaran."],
  ],
  detail: [
    ["biodata", "Periksa identitas", "Cocokkan nama dan nomor booking sebelum mengubah data. Gunakan identitas fiktif selama demo."],
    ["paket", "Pastikan tagihan benar", "Cek paket, tipe kamar, dan harga akhir. Pastikan paket sudah dipilih sebelum mencatat pembayaran."],
    ["pembayaran", "Catat pembayaran", "Buka tab ini dan pilih Tambah Pembayaran. Masukkan jumlah yang baru diterima, bukan total harga paket. Periksa bukti dan nominal sebelum verifikasi."],
    ["dokumen", "Lengkapi dokumen", "Pilih Upload Dokumen pada jenis dokumen yang sesuai. Untuk simulasi, gunakan berkas contoh tanpa data pribadi."],
  ],
} as const;

export function DemoTour({ page, ready = true }: { page: keyof typeof guides; ready?: boolean }) {
  const active = useRef<Driver | null>(null);
  const button = useRef<HTMLButtonElement>(null);

  async function start() {
    const { driver } = await import("driver.js");
    if (!button.current || active.current?.isActive()) return;
    const steps = guides[page].flatMap(([id, title, description]) => {
      const element = document.querySelector<HTMLElement>(`[data-guide="${id}"]`);
      return element?.getClientRects().length ? [{ element, popover: { title, description } }] : [];
    });
    if (!steps.length) return;
    active.current = driver({
      steps, showProgress: true, progressText: "{{current}} / {{total}}",
      nextBtnText: "Lanjut", prevBtnText: "Kembali", doneBtnText: "Selesai",
      closeBtnLabel: "Tutup panduan", disableActiveInteraction: true,
      animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      popoverClass: "demo-guide", stageRadius: 10, stagePadding: 5,
      overlayColor: "#061932", overlayOpacity: 0.68,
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
        timer = window.setTimeout(() => { if (button.current) void button.current.click(); }, 650);
      }
    } catch { /* Manual tour remains available. */ }
    return () => {
      window.clearTimeout(timer);
      active.current?.destroy();
    };
  }, [page, ready]);

  if (process.env.NEXT_PUBLIC_API_URL !== "https://demotravelumroh.hammad.studio/api") return null;
  return (
    <Button ref={button} type="button" data-guide={page} size="sm" variant="outline"
      disabled={!ready} onClick={start} className="gap-2 text-primary">
      <CircleHelp className="h-4 w-4" /> Panduan
    </Button>
  );
}
