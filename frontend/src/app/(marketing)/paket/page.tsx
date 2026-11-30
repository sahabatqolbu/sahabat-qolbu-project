import type { Metadata } from "next";
import { Suspense } from "react";
import PackageBrowser from "@/components/sq/PackageBrowser";
import ScheduleBoard from "@/components/sq/ScheduleBoard";
import { WaLink } from "@/components/sq/chrome";
import { IconCalendar, IconCheck } from "@/components/sq/icons";
import { Closing, PageHead, rupiah, viewPackage } from "@/components/sq/ui";
import { getDashboardBaseUrl } from "@/lib/dashboard-url";
import { getMarketingPackages, getPublicPackageScheduleLists } from "@/lib/public-api";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Paket Umroh Sahabat Qolbu",
  description:
    "Semua paket umroh Sahabat Qolbu: jadwal, harga kamar Quad, Triple, dan Double, status seat, dan riwayat keberangkatan.",
  alternates: { canonical: "/paket" },
};

const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const monthName = (key: string) => {
  const [y, m] = key.split("-").map(Number);
  return m ? `${MONTHS[m - 1]} ${y}` : key;
};

export default async function PackagesPage() {
  const [packages, lists] = await Promise.all([getMarketingPackages(), getPublicPackageScheduleLists()]);
  const open = packages.map(viewPackage).filter((v) => v.open);
  const cheapest = open.length ? Math.min(...open.map((v) => v.price).filter(Boolean)) : 0;
  const months = [...new Set(open.map((v) => v.month).filter(Boolean))].sort();
  const now = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date()); // YYYY-MM-DD WIB
  const activeLists = lists
    .map((list) => ({ ...list, items: list.items.filter((item) => item.departureDate.slice(0, 10) > now) }))
    .filter((list) => list.items.length);

  return (
    <>
      <PageHead
        image="/sq/clock-tower.webp"
        crumbs={[{ href: "/", label: "Beranda" }, { label: "Paket Umroh" }]}
        title="Paket umroh Sahabat Qolbu"
        lead="Saring berdasarkan bulan, jenis, maskapai, atau status. Harga per orang untuk setiap tipe kamar langsung terlihat."
      >
        <div className="hchips">
          <span className="ok"><IconCheck />{open.length} jadwal masih tersedia</span>
          {months.length ? (
            <span><IconCalendar />{monthName(months[0])}{months.length > 1 ? ` sampai ${monthName(months[months.length - 1])}` : ""}</span>
          ) : null}
          {cheapest ? <span>Mulai {rupiah(cheapest)}</span> : null}
        </div>
        {activeLists.length ? (
          <div className="hactions">
            <a className="btn btn-gold" href="#jadwal"><IconCalendar />Lihat daftar jadwal per bulan</a>
          </div>
        ) : null}
      </PageHead>

      <Suspense fallback={null}>
        <PackageBrowser packages={packages} />
      </Suspense>

      {activeLists.length ? (
        <section className="sec sched" id="jadwal" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <h2 className="h2" style={{ fontSize: 26 }}>Daftar jadwal per bulan</h2>
            <p className="lead">Pilih bulan keberangkatan, lalu cek seat ke admin lewat WhatsApp.</p>
            <ScheduleBoard lists={activeLists} />
          </div>
        </section>
      ) : null}
      <Closing
        title="Belum menemukan jadwal yang pas?"
        text="Ceritakan rencana keluarga Anda. Admin bantu carikan tanggal, maskapai, dan tipe kamar yang sesuai."
        primary={<WaLink className="btn btn-gold" message="Assalamualaikum, saya ingin dicarikan jadwal umroh">Konsultasi via WhatsApp</WaLink>}
        secondary={<a className="btn btn-ghost" href={`${getDashboardBaseUrl()}/daftar-paket`}>Isi form pendaftaran</a>}
      />
    </>
  );
}
