"use client";

import { useMemo, useState } from "react";
import type { PublicPackageScheduleItem, PublicPackageScheduleList } from "@/lib/public-api";
import { WaLink } from "./chrome";
import { IconCalendar, IconHotel, IconPlane, IconWa } from "./icons";
import { rupiah, titleCase } from "./ui";

const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const STATUS: Record<string, string> = { SOLD_OUT: "Penuh", CLOSED: "Tutup" };

const monthLabel = (key: string) => {
  const [y, m] = key.split("-").map(Number);
  return m ? `${MONTHS[m - 1]} ${y}` : key;
};
const dateLabel = (iso: string) => {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)}`;
};
const price = (value: string) => (Number(value) > 0 ? rupiah(Number(value)) : "-");
const same = (items: PublicPackageScheduleItem[], key: (item: PublicPackageScheduleItem) => string) =>
  items.every((item) => key(item) === key(items[0]));
// "PAKET TAKBIRAN 12 HARI - OPSI GARUDA SAFWA" -> program "PAKET TAKBIRAN 12 HARI", opsi "GARUDA SAFWA"
const splitName = (name: string) => {
  const match = name.match(/^(.*?)\s*[-–]\s*OPSI\b\s*(.*)$/i);
  return match ? { program: match[1], option: match[2] || "" } : { program: name, option: "" };
};

type Option = { list: PublicPackageScheduleList; label: string; items: PublicPackageScheduleItem[] };
type Program = { key: string; title: string; subtitle?: string | null; note?: string | null; options: Option[] };

function OptionBlock({ program, option }: { program: string; option: Option }) {
  const { items, label } = option;
  const first = items[0];
  const sharedHotels = same(items, (i) => `${i.hotelMakkahLabel}|${i.hotelMadinahLabel}`);
  const sharedPrices = same(items, (i) => `${i.priceQuad}|${i.priceTriple}|${i.priceDouble}`);
  const sharedAirline = same(items, (i) => `${i.airline?.name}|${i.route}`);
  const sameDuration = same(items, (i) => String(i.duration));
  const sharedNote = first.note && same(items, (i) => i.note || "") ? first.note : "";
  const bookable = items.filter((i) => i.effectiveStatus === "CHECK_SEAT");
  const name = titleCase(program) + (label ? ` (opsi ${titleCase(label)})` : "");

  return (
    <div className="sopt">
      {label ? <h4>Opsi {titleCase(label)}</h4> : null}
      <ul className="sfacts">
        {sharedAirline ? <li><IconPlane />{first.airline?.name || "Maskapai menyusul"}{first.route ? ` · ${first.route}` : ""}</li> : null}
        {sharedHotels ? (
          <>
            <li><IconHotel />Makkah: {first.hotelMakkahLabel}</li>
            <li><IconHotel />Madinah: {first.hotelMadinahLabel}</li>
          </>
        ) : null}
      </ul>
      {sharedPrices ? (
        <dl className="sprices">
          <div><dt>Quad</dt><dd>{price(first.priceQuad)}</dd></div>
          <div><dt>Triple</dt><dd>{price(first.priceTriple)}</dd></div>
          <div><dt>Double</dt><dd>{price(first.priceDouble)}</dd></div>
        </dl>
      ) : null}
      {sharedHotels && sharedPrices && sharedAirline ? (
        <ul className="schips" aria-label="Tanggal berangkat">
          {items.map((item) => {
            const closed = item.effectiveStatus !== "CHECK_SEAT";
            return (
              <li key={item.id} className={closed ? "off" : undefined}>
                <b>{dateLabel(item.departureDate)}</b>
                {!sameDuration && item.duration ? <small>{item.duration} hari</small> : null}
                {closed ? <em>{STATUS[item.effectiveStatus] || item.effectiveStatus}</em> : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <ul className="srows" aria-label="Tanggal berangkat">
          {items.map((item) => {
            const closed = item.effectiveStatus !== "CHECK_SEAT";
            return (
              <li key={item.id} className={closed ? "off" : undefined}>
                <span className="sdate">
                  <b>{dateLabel(item.departureDate)}</b>
                  {!sameDuration && item.duration ? <small>{item.duration} hari</small> : null}
                  {closed ? <em>{STATUS[item.effectiveStatus] || item.effectiveStatus}</em> : null}
                </span>
                <span className="sdet">
                  {!sharedAirline ? <span>{item.airline?.name || "Maskapai menyusul"}</span> : null}
                  {!sharedHotels ? <small>{item.hotelMakkahLabel} · {item.hotelMadinahLabel}</small> : null}
                </span>
                {!sharedPrices ? (
                  <span className="sq4"><small>Quad</small><b>{price(item.priceQuad)}</b></span>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
      {sharedNote ? <p className="snote">{first.note}</p> : null}
      {bookable.length ? (
        <WaLink
          className="btn btn-wa sbtn"
          message={`Assalamualaikum, saya ingin cek seat ${name}, keberangkatan ${bookable.map((i) => dateLabel(i.departureDate)).join("; ")} ${first.departureDate.slice(0, 4)}`}
        >
          <IconWa />Cek seat
        </WaLink>
      ) : null}
    </div>
  );
}

/** Paket tipe daftar jadwal: per bulan keberangkatan, opsi satu program digabung dalam satu kartu. */
export default function ScheduleBoard({ lists }: { lists: PublicPackageScheduleList[] }) {
  const months = useMemo(() => {
    const byMonth = new Map<string, Map<string, Program>>();
    for (const list of lists) {
      const { program, option } = splitName(list.name);
      for (const item of [...list.items].sort((a, b) => a.departureDate.localeCompare(b.departureDate))) {
        const month = item.departureDate.slice(0, 7);
        const programs = byMonth.get(month) || new Map<string, Program>();
        const key = program.toUpperCase();
        const entry = programs.get(key) || { key, title: program, subtitle: list.subtitle, note: list.note, options: [] };
        let opt = entry.options.find((o) => o.list.id === list.id);
        if (!opt) entry.options.push((opt = { list, label: option, items: [] }));
        opt.items.push(item);
        programs.set(key, entry);
        byMonth.set(month, programs);
      }
    }
    const firstDate = (p: Program) => p.options.map((o) => o.items[0].departureDate).sort()[0];
    return [...byMonth.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, programs]) => {
        const list = [...programs.values()].sort((a, b) => firstDate(a).localeCompare(firstDate(b)));
        return { key, programs: list, count: list.reduce((n, p) => n + p.options.reduce((m, o) => m + o.items.length, 0), 0) };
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
            <span>{m.programs.length} program, {m.count} tanggal</span>
          </button>
        ))}
      </div>

      <div className="sgrid" role="tabpanel" aria-label={monthLabel(current.key)}>
        {current.programs.map((p) => {
          const durations = [...new Set(p.options.flatMap((o) => o.items.map((i) => i.duration)).filter(Boolean))];
          return (
            <article className="scard" key={p.key}>
              <header>
                <h3>{titleCase(p.title)}</h3>
                {durations.length ? <span className="sdur">{durations.join(" / ")} hari</span> : null}
              </header>
              {p.subtitle ? <p className="ssub">{p.subtitle}</p> : null}
              {p.options.map((o) => <OptionBlock key={o.list.id} program={p.title} option={o} />)}
              {p.note ? <p className="snote">{p.note}</p> : null}
            </article>
          );
        })}
      </div>
      <p className="shint"><IconCalendar />Harga per orang. Seat dikonfirmasi admin lewat WhatsApp.</p>
    </div>
  );
}
