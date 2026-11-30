"use client";

import { useMemo, useState } from "react";
import type { PublicPackageScheduleItem, PublicPackageScheduleList } from "@/lib/public-api";
import { WaLink } from "./chrome";
import { IconCalendar, IconHotel, IconPlane, IconWa } from "./icons";
import { rupiah, titleCase } from "./ui";

const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const STATUS: Record<string, string> = { CHECK_SEAT: "Cek seat", SOLD_OUT: "Penuh", CLOSED: "Tutup" };

const monthLabel = (key: string) => {
  const [y, m] = key.split("-").map(Number);
  return m ? `${MONTHS[m - 1]} ${y}` : key;
};
const dateLabel = (iso: string) => {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)}`;
};
const price = (value: string) => (Number(value) > 0 ? rupiah(Number(value)) : "-");
const uniq = (values: (string | null | undefined)[]) => [...new Set(values.filter(Boolean))] as string[];

type Row = { list: PublicPackageScheduleList; items: PublicPackageScheduleItem[] };

function ScheduleRow({ no, row }: { no: number; row: Row }) {
  const [open, setOpen] = useState(false);
  const { list, items } = row;
  const name = titleCase(list.name);
  const airlines = uniq(items.map((i) => i.airline?.name));
  const durations = uniq(items.map((i) => (i.duration ? String(i.duration) : "")));
  const makkah = uniq(items.map((i) => i.hotelMakkahLabel));
  const quads = items.map((i) => Number(i.priceQuad)).filter((n) => n > 0);
  const bookable = items.filter((i) => i.effectiveStatus === "CHECK_SEAT");
  const panelId = `jadwal-${list.id}`;

  return (
    <li className={`srow${bookable.length ? "" : " off"}`}>
      <div className="srow-main">
        <span className="sno">{no}</span>
        <div className="sname">
          <h3>{name}</h3>
          <ul className="smeta">
            {durations.length ? <li><IconCalendar />{durations.join(" / ")} hari</li> : null}
            {airlines.length ? <li><IconPlane />{airlines.join(", ")}</li> : null}
            {makkah.length ? <li><IconHotel />Makkah: {makkah.length > 1 ? `${makkah.length} pilihan hotel` : makkah[0]}</li> : null}
          </ul>
          <p className="sdates">
            Berangkat: {uniq(items.map((i) => dateLabel(i.departureDate))).join(" · ")}
          </p>
        </div>
        <div className="sfrom">
          <small>Mulai dari</small>
          <b>{quads.length ? rupiah(Math.min(...quads)) : "Hubungi admin"}</b>
          <small>per orang, kamar Quad</small>
        </div>
        <div className="sacts">
          {bookable.length ? (
            <WaLink className="btn btn-wa" message={`Assalamualaikum, saya ingin cek seat ${name}, keberangkatan ${uniq(bookable.map((i) => dateLabel(i.departureDate))).join("; ")} ${items[0].departureDate.slice(0, 4)}`}>
              <IconWa />Cek seat
            </WaLink>
          ) : (
            <span className="soff">Tutup</span>
          )}
          <button type="button" className="btn btn-line" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((v) => !v)}>
            {open ? "Tutup detail" : "Lihat detail"}
          </button>
        </div>
      </div>
      {open ? (
        <div className="sdetail" id={panelId}>
          {list.subtitle ? <p className="ssub">{list.subtitle}</p> : null}
          <div className="scroll">
            <table className="stbl">
              <thead>
                <tr>
                  <th scope="col">Tanggal</th>
                  <th scope="col">Maskapai</th>
                  <th scope="col">Hotel</th>
                  <th scope="col" className="n">Quad</th>
                  <th scope="col" className="n">Triple</th>
                  <th scope="col" className="n">Double</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.id}>
                    <td className="nw"><b>{dateLabel(i.departureDate)}</b>{i.duration ? <small>{i.duration} hari</small> : null}</td>
                    <td>{i.airline?.name || "-"}{i.route ? <small>{i.route}</small> : null}</td>
                    <td><small>Makkah</small>{i.hotelMakkahLabel}<small>Madinah</small>{i.hotelMadinahLabel}</td>
                    <td className="n">{price(i.priceQuad)}</td>
                    <td className="n">{price(i.priceTriple)}</td>
                    <td className="n">{price(i.priceDouble)}</td>
                    <td><span className={`sstat ${i.effectiveStatus === "CHECK_SEAT" ? "ok" : ""}`}>{STATUS[i.effectiveStatus] || i.effectiveStatus}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {uniq(items.map((i) => i.note)).map((note) => <p className="snote" key={note}>{note}</p>)}
          {list.note ? <p className="snote">{list.note}</p> : null}
        </div>
      ) : null}
    </li>
  );
}

/** Paket tipe daftar jadwal: filter bulan, lalu daftar bernomor, satu baris per daftar dari dashboard. */
export default function ScheduleBoard({ lists }: { lists: PublicPackageScheduleList[] }) {
  const months = useMemo(() => {
    const byMonth = new Map<string, Row[]>();
    for (const list of lists) {
      for (const item of list.items) {
        const key = item.departureDate.slice(0, 7);
        const rows = byMonth.get(key) || [];
        let row = rows.find((r) => r.list.id === list.id);
        if (!row) rows.push((row = { list, items: [] }));
        row.items.push(item);
        byMonth.set(key, rows);
      }
    }
    return [...byMonth.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, rows]) => {
        rows.forEach((r) => r.items.sort((a, b) => a.departureDate.localeCompare(b.departureDate)));
        rows.sort((a, b) => a.items[0].departureDate.localeCompare(b.items[0].departureDate));
        return { key, rows };
      });
  }, [lists]);
  const [active, setActive] = useState(months[0]?.key || "");
  const current = months.find((m) => m.key === active) || months[0];
  if (!current) return null;

  return (
    <div className="sboard">
      <div className="smonths" role="tablist" aria-label="Bulan keberangkatan">
        {months.map((m) => (
          <button key={m.key} type="button" role="tab" aria-selected={m.key === current.key} onClick={() => setActive(m.key)}>
            <b>{monthLabel(m.key)}</b>
            <span>{m.rows.length} paket</span>
          </button>
        ))}
      </div>
      <ol className="slist" role="tabpanel" aria-label={monthLabel(current.key)} key={current.key}>
        {current.rows.map((row, i) => <ScheduleRow key={row.list.id} no={i + 1} row={row} />)}
      </ol>
      <p className="shint"><IconCalendar />Harga per orang. Seat dikonfirmasi admin lewat WhatsApp.</p>
    </div>
  );
}
