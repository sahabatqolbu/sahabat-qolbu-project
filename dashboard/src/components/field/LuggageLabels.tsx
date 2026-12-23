"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import type { FieldJamaah, FieldPackage, Luggage } from "@/services/fieldOpsService";

// Printable QR labels. Only this block is visible when printing (see the <style> below).
export function LuggageLabels({ pkg, jamaah, luggage }: { pkg: FieldPackage; jamaah: FieldJamaah[]; luggage: Luggage[] }) {
  const [qr, setQr] = useState<Record<string, string>>({});

  useEffect(() => {
    let alive = true;
    Promise.all(luggage.map(async (l) => [l.code, await QRCode.toDataURL(l.code, { margin: 1, width: 240 })] as const)).then(
      (pairs) => alive && setQr(Object.fromEntries(pairs)),
    );
    return () => {
      alive = false;
    };
  }, [luggage]);

  const byId = new Map(jamaah.map((j) => [j.id, j]));
  const seq = new Map<number, number>();
  const totals = new Map<number, number>();
  luggage.forEach((l) => totals.set(l.jamaahDataId, (totals.get(l.jamaahDataId) ?? 0) + 1));

  return (
    <div className="luggage-print-area grid grid-cols-2 gap-3 sm:grid-cols-3 print:grid-cols-3 print:gap-2">
      <style>{`@media print {
        body * { visibility: hidden; }
        .luggage-print-area, .luggage-print-area * { visibility: visible; }
        .luggage-print-area { position: absolute; left: 0; top: 0; width: 100%; }
        .luggage-label { break-inside: avoid; }
      }`}</style>
      {luggage.map((l) => {
        const n = (seq.get(l.jamaahDataId) ?? 0) + 1;
        seq.set(l.jamaahDataId, n);
        const j = byId.get(l.jamaahDataId);
        return (
          <div key={l.id} className="luggage-label flex items-center gap-3 rounded-lg border border-gray-300 p-3">
            {qr[l.code] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr[l.code]} alt={l.code} className="size-24 shrink-0" />
            ) : (
              <div className="size-24 shrink-0 bg-gray-100" />
            )}
            <div className="min-w-0 text-xs leading-tight text-gray-900">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Sahabat Qolbu</p>
              <p className="mt-1 truncate text-sm font-semibold">{j?.name ?? "-"}</p>
              <p className="truncate">{pkg.name}</p>
              <p className="mt-1 font-mono">{l.code}</p>
              <p>
                Koper {n}/{totals.get(l.jamaahDataId)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
