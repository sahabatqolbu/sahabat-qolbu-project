"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { ChevronRight, Package2, Printer, ScanLine, Search } from "lucide-react";
import { packageService } from "@/services/packageService";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

type Pkg = { id: number; name: string; code?: string; departureDate?: string | null };

const STEPS = [
  { icon: Printer, title: "1. Cetak label koper", text: "Buka paket → tab Koper & Label → tambah koper tiap jamaah → Cetak label, tempel di koper." },
  { icon: ScanLine, title: "2. Absen koper di lapangan", text: "Tab Cekpoin Koper → buat cekpoin (lokasi + jam) → Mulai scan pakai kamera HP." },
  { icon: Package2, title: "3. Serah terima perlengkapan", text: "Tab Perlengkapan → isi daftar barang paket → centang barang yang sudah diterima jamaah." },
];

export default function FieldOpsHubPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["field-hub-packages", search],
    queryFn: () => packageService.getAll({ search: search || undefined, isActive: true, limit: 100 }),
  });
  const now = Date.now();
  const packages: Pkg[] = [...(data?.data?.packages ?? [])].sort((a: Pkg, b: Pkg) => {
    const ta = a.departureDate ? new Date(a.departureDate).getTime() : Infinity;
    const tb = b.departureDate ? new Date(b.departureDate).getTime() : Infinity;
    // upcoming first (nearest departure), past trips after
    const pa = ta < now ? 1 : 0;
    const pb = tb < now ? 1 : 0;
    return pa - pb || (pa ? tb - ta : ta - tb);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Operasional Lapangan</h1>
        <p className="text-sm text-muted-foreground">Absen koper pakai barcode dan catat serah terima perlengkapan jamaah. Pilih paket dulu.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }) => (
          <Card key={title}>
            <CardContent className="flex gap-3 p-4">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div>
                <p className="text-sm font-medium text-gray-900">{title}</p>
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Cari paket..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="space-y-2">
        {isLoading && [0, 1, 2].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
        {!isLoading && packages.length === 0 && <p className="text-sm text-muted-foreground">Tidak ada paket aktif.</p>}
        {packages.map((pkg) => (
          <Link key={pkg.id} href={`/admin/packages/${pkg.id}/lapangan`} className="block">
            <Card className="transition-colors hover:bg-gray-50">
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium text-gray-900">{pkg.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {pkg.code}
                    {pkg.departureDate && ` · Berangkat ${format(new Date(pkg.departureDate), "d MMM yyyy", { locale: localeId })}`}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
