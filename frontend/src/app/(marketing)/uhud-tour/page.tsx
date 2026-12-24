import type { Metadata } from "next";
import { WaLink } from "@/components/sq/chrome";
import { IconCard, IconCheck, IconPin, IconPlane, IconShield, IconWa } from "@/components/sq/icons";
import { Closing } from "@/components/sq/ui";

const UHUD_URL = "https://bch.uhudtour.com/";
const SQ_PT = "PT. Sahabat Qolbu Cahaya Baitullah";
const WA_MESSAGE = "Assalamualaikum, saya ingin daftar paket umroh Uhud Tour melalui Sahabat Qolbu";

export const metadata: Metadata = {
  title: "Daftar Umroh Uhud Tour lewat Sahabat Qolbu",
  description: `Kabar gembira: paket umroh Uhud Tour kini bisa didaftarkan melalui ${SQ_PT}, di kantor SQ atau online.`,
  alternates: { canonical: "/uhud-tour" },
};

function InfoButton({ className = "btn btn-gold" }: { className?: string }) {
  return (
    <a className={className} href={UHUD_URL} target="_blank" rel="noopener noreferrer">
      Lihat info lengkap paket
    </a>
  );
}

export default function UhudTourPage() {
  return (
    <>
      <section className="uh-hero">
        <div className="wrap">
          <div>
            <div className="uh-duo" aria-label="Sahabat Qolbu bersama Uhud Tour">
              {/* eslint-disable @next/next/no-img-element */}
              <img src="/sq/brand-icon.png" alt="Sahabat Qolbu" width={44} height={44} />
              <span aria-hidden="true">×</span>
              <img src="/sq/uhud/logo-h.png" alt="Uhud Tour" width={150} height={56} />
              {/* eslint-enable @next/next/no-img-element */}
            </div>
            <p className="uh-big">Kabar Gembira!</p>
            <h1>
              Paket umroh <b>Uhud Tour</b> kini bisa didaftarkan melalui <b>{SQ_PT}</b>
            </h1>
            <p className="uh-lead">Daftar langsung di kantor Sahabat Qolbu atau online, lalu bayar ke rekening resmi yang Anda pilih.</p>
            <div className="uh-cta">
              <InfoButton />
              <WaLink className="btn btn-ghost" message={WA_MESSAGE}>
                <IconWa />Tanya admin SQ
              </WaLink>
            </div>
          </div>
          <figure className="uh-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/sq/uhud/ustadz.webp" alt="Ustadz Khalid Basalamah, Uhud Tour" width={960} height={540} />
            <figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/sq/uhud/logo-h.png" alt="" width={480} height={180} />
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="sec uh-sec">
        <div className="wrap">
          <span className="eyebrow">Cara daftar</span>
          <h2 className="h2">Dua cara daftar paket Uhud Tour</h2>
          <div className="uh-grid">
            <article className="uh-card">
              <span className="uh-num">1</span>
              <i><IconPin width={24} height={24} /></i>
              <h3>Datang ke kantor SQ</h3>
              <p>Tim {SQ_PT} membantu memilih paket Uhud Tour, mengecek dokumen, dan menyelesaikan pendaftaran.</p>
              <WaLink className="btn btn-line" message={WA_MESSAGE}>
                <IconWa />Buat janji via WhatsApp
              </WaLink>
            </article>
            <article className="uh-card">
              <span className="uh-num">2</span>
              <i><IconPlane width={24} height={24} /></i>
              <h3>Daftar online</h3>
              <p>Lihat jadwal, harga, dan detail paket di situs resmi Uhud Tour, lalu daftar dari rumah.</p>
              <InfoButton />
            </article>
          </div>
        </div>
      </section>

      <section className="sec uh-sec uh-pay">
        <div className="wrap">
          <span className="eyebrow">Pembayaran</span>
          <h2 className="h2">Bayar ke rekening yang Anda pilih</h2>
          <div className="uh-grid">
            <article className="uh-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="uh-logo" src="/sq/uhud/logo-h.png" alt="Uhud Tour" width={480} height={180} loading="lazy" />
              <h3><IconCard width={20} height={20} />Rekening resmi Uhud Tour</h3>
              <p>Transfer langsung ke rekening perusahaan Uhud Tour (PT Zahra Oto Mandiri).</p>
            </article>
            <article className="uh-card">
              <div className="uh-sq">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/sq/brand-icon.png" alt="" width={48} height={48} loading="lazy" />
                <b>{SQ_PT}</b>
              </div>
              <h3><IconCard width={20} height={20} />Rekening {SQ_PT}</h3>
              <p>Transfer ke rekening atas nama perusahaan Sahabat Qolbu.</p>
            </article>
          </div>
          <p className="uh-note">
            <IconShield width={20} height={20} />
            Pastikan rekening tujuan atas nama perusahaan. Jangan transfer ke rekening pribadi siapa pun. Ragu? Tanyakan nomor rekening ke admin SQ.
          </p>
          <ul className="uh-checks">
            <li><IconCheck />Pendaftaran dibantu tim SQ</li>
            <li><IconCheck />Bisa datang ke kantor atau online</li>
            <li><IconCheck />Dua pilihan rekening resmi</li>
          </ul>
        </div>
      </section>

      <Closing
        title="Siap berangkat umroh bersama Uhud Tour?"
        text={`Daftar melalui ${SQ_PT}. Tim kami siap membantu dari pemilihan paket sampai keberangkatan.`}
        primary={<InfoButton />}
        secondary={<WaLink className="btn btn-ghost" message={WA_MESSAGE}>Tanya admin SQ</WaLink>}
      />
    </>
  );
}
