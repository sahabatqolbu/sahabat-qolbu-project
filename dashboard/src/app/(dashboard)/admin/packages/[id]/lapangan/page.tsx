"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { ArrowLeft, Luggage as LuggageIcon, MapPin, Package2, Plus, Printer, ScanLine, Trash2, X } from "lucide-react";
import { apiError, fieldOpsService } from "@/services/fieldOpsService";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { LuggageLabels } from "@/components/field/LuggageLabels";

const nowLocal = () => format(new Date(), "yyyy-MM-dd'T'HH:mm");

export default function PackageFieldPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const packageId = Number.parseInt(id, 10);
  const { data } = useQuery({ queryKey: ["field-checkpoints", packageId], queryFn: () => fieldOpsService.getCheckpoints(packageId) });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href={`/admin/packages/${packageId}`}>
          <Button variant="ghost" size="icon" aria-label="Kembali">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Operasional Lapangan</h1>
          <p className="text-sm text-muted-foreground">{data?.package.name ?? "Memuat paket..."}</p>
        </div>
      </div>

      <Tabs defaultValue="cekpoin">
        <TabsList>
          <TabsTrigger value="cekpoin">Cekpoin Koper</TabsTrigger>
          <TabsTrigger value="koper">Koper & Label</TabsTrigger>
          <TabsTrigger value="perlengkapan">Perlengkapan</TabsTrigger>
        </TabsList>
        <TabsContent value="cekpoin">
          <CheckpointTab packageId={packageId} />
        </TabsContent>
        <TabsContent value="koper">
          <LuggageTab packageId={packageId} />
        </TabsContent>
        <TabsContent value="perlengkapan">
          <EquipmentTab packageId={packageId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CheckpointTab({ packageId }: { packageId: number }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState({ location: "", checkpointAt: nowLocal(), notes: "" });
  const { data, isLoading } = useQuery({ queryKey: ["field-checkpoints", packageId], queryFn: () => fieldOpsService.getCheckpoints(packageId) });

  const create = useMutation({
    mutationFn: () => fieldOpsService.createCheckpoint(packageId, { ...form, checkpointAt: new Date(form.checkpointAt).toISOString() }),
    onSuccess: () => {
      setForm({ location: "", checkpointAt: nowLocal(), notes: "" });
      qc.invalidateQueries({ queryKey: ["field-checkpoints", packageId] });
      toast({ title: "Cekpoin dibuat" });
    },
    onError: (e) => toast({ variant: "destructive", title: "Gagal membuat cekpoin", description: apiError(e) }),
  });
  const remove = useMutation({
    mutationFn: (checkpointId: number) => fieldOpsService.deleteCheckpoint(checkpointId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["field-checkpoints", packageId] }),
    onError: (e) => toast({ variant: "destructive", title: "Gagal menghapus", description: apiError(e) }),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cekpoin baru</CardTitle>
          <CardDescription>Misal: Hotel Madinah, jam 09.00 sebelum bus berangkat.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              create.mutate();
            }}
          >
            <Input placeholder="Lokasi" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required maxLength={160} />
            <Input type="datetime-local" value={form.checkpointAt} onChange={(e) => setForm({ ...form, checkpointAt: e.target.value })} required />
            <Textarea placeholder="Catatan (opsional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} />
            <Button type="submit" className="w-full" disabled={create.isPending}>
              <Plus className="mr-2 h-4 w-4" /> Buat cekpoin
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {isLoading && <Skeleton className="h-24 w-full" />}
        {data && data.totalLuggage === 0 && (
          <p className="rounded-xl border bg-gray-50 p-4 text-sm text-gray-600">
            Belum ada koper terdaftar. Tambahkan koper jamaah di tab <b>Koper & Label</b> dulu, lalu cetak labelnya.
          </p>
        )}
        {data?.checkpoints.length === 0 && <p className="text-sm text-muted-foreground">Belum ada cekpoin.</p>}
        {data?.checkpoints.map((c) => {
          const done = c.scannedCount ?? 0;
          const complete = data.totalLuggage > 0 && done >= data.totalLuggage;
          return (
            <Card key={c.id}>
              <CardContent className="flex flex-wrap items-center gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-semibold text-gray-900">
                    <MapPin className="h-4 w-4 text-gray-400" /> {c.location}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(c.checkpointAt), "EEEE, d MMM yyyy · HH:mm", { locale: localeId })}
                    {c.createdByName ? ` · dibuat ${c.createdByName}` : ""}
                  </p>
                  {c.notes && <p className="mt-1 text-sm text-gray-600">{c.notes}</p>}
                </div>
                <p className={`text-sm font-medium tabular-nums ${complete ? "text-emerald-700" : "text-amber-700"}`}>
                  {done}/{data.totalLuggage} koper
                </p>
                <Link href={`/admin/packages/${packageId}/lapangan/cekpoin/${c.id}`}>
                  <Button size="sm">
                    <ScanLine className="mr-2 h-4 w-4" /> Scan
                  </Button>
                </Link>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Hapus cekpoin"
                  className="text-gray-500 hover:text-red-600"
                  onClick={() => confirm(`Hapus cekpoin ${c.location} beserta data scannya?`) && remove.mutate(c.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function LuggageTab({ packageId }: { packageId: number }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [printing, setPrinting] = useState(false);
  const { data, isLoading } = useQuery({ queryKey: ["field-luggage", packageId], queryFn: () => fieldOpsService.getLuggage(packageId) });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["field-luggage", packageId] });
    qc.invalidateQueries({ queryKey: ["field-checkpoints", packageId] });
  };

  const add = useMutation({
    mutationFn: ({ jamaahDataId, count }: { jamaahDataId: number; count: number }) => fieldOpsService.addLuggage(packageId, jamaahDataId, count),
    onSuccess: refresh,
    onError: (e) => toast({ variant: "destructive", title: "Gagal menambah koper", description: apiError(e) }),
  });
  const remove = useMutation({
    mutationFn: (luggageId: number) => fieldOpsService.deleteLuggage(luggageId),
    onSuccess: refresh,
    onError: (e) => toast({ variant: "destructive", title: "Gagal menghapus koper", description: apiError(e) }),
  });

  if (isLoading || !data) return <Skeleton className="h-40 w-full" />;
  const withoutLuggage = data.jamaah.filter((j) => !data.luggage.some((l) => l.jamaahDataId === j.id));

  if (printing) {
    return (
      <div className="space-y-4">
        <div className="flex gap-2 print:hidden">
          <Button onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" /> Cetak sekarang
          </Button>
          <Button variant="outline" onClick={() => setPrinting(false)}>
            Kembali
          </Button>
        </div>
        <LuggageLabels pkg={data.package} jamaah={data.jamaah} luggage={data.luggage} />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle className="text-base">Koper jamaah</CardTitle>
          <CardDescription>
            {data.luggage.length} koper dari {data.jamaah.length} jamaah. Tiap koper dapat 1 label QR.
          </CardDescription>
        </div>
        <div className="flex gap-2">
          {withoutLuggage.length > 0 && (
            <Button
              variant="outline"
              disabled={add.isPending}
              onClick={async () => {
                for (const j of withoutLuggage) await add.mutateAsync({ jamaahDataId: j.id, count: 1 });
              }}
            >
              <Plus className="mr-2 h-4 w-4" /> 1 koper utk {withoutLuggage.length} jamaah yg belum punya
            </Button>
          )}
          <Button disabled={!data.luggage.length} onClick={() => setPrinting(true)}>
            <Printer className="mr-2 h-4 w-4" /> Cetak label
          </Button>
        </div>
      </CardHeader>
      <CardContent className="divide-y p-0">
        {data.jamaah.length === 0 && <p className="p-4 text-sm text-muted-foreground">Belum ada jamaah di paket ini.</p>}
        {data.jamaah.map((j) => {
          const mine = data.luggage.filter((l) => l.jamaahDataId === j.id);
          return (
            <div key={j.id} className="flex flex-wrap items-center gap-3 px-6 py-3">
              <div className="min-w-48 flex-1">
                <p className="font-medium text-gray-900">{j.name}</p>
                <p className="text-xs text-muted-foreground">{j.bookingNumber}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {mine.map((l) => (
                  <span key={l.id} className="inline-flex items-center gap-1 rounded-md border bg-white px-2 py-0.5 font-mono text-xs text-gray-700">
                    <LuggageIcon className="h-3 w-3 text-gray-400" /> {l.code}
                    <button
                      type="button"
                      aria-label={`Hapus koper ${l.code}`}
                      className="text-gray-400 hover:text-red-600"
                      onClick={() => confirm(`Hapus koper ${l.code}? Label yang sudah dicetak tidak berlaku lagi.`) && remove.mutate(l.id)}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <Button size="sm" variant="outline" disabled={add.isPending} onClick={() => add.mutate({ jamaahDataId: j.id, count: 1 })}>
                <Plus className="mr-1 h-3.5 w-3.5" /> Koper
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function EquipmentTab({ packageId }: { packageId: number }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const key = ["field-equipment", packageId];
  const { data, isLoading } = useQuery({ queryKey: key, queryFn: () => fieldOpsService.getEquipment(packageId) });
  const refresh = () => qc.invalidateQueries({ queryKey: key });

  const addItem = useMutation({
    mutationFn: () => fieldOpsService.addEquipmentItem(packageId, name),
    onSuccess: () => {
      setName("");
      refresh();
    },
    onError: (e) => toast({ variant: "destructive", title: "Gagal menambah barang", description: apiError(e) }),
  });
  const removeItem = useMutation({
    mutationFn: (itemId: number) => fieldOpsService.deleteEquipmentItem(itemId),
    onSuccess: refresh,
    onError: (e) => toast({ variant: "destructive", title: "Gagal menghapus barang", description: apiError(e) }),
  });
  const toggle = useMutation({
    mutationFn: (v: { jamaahDataId: number; itemId: number; handed: boolean }) => fieldOpsService.setHandover(v.jamaahDataId, v.itemId, v.handed),
    onSuccess: refresh,
    onError: (e) => toast({ variant: "destructive", title: "Gagal menyimpan", description: apiError(e) }),
  });

  if (isLoading || !data) return <Skeleton className="h-40 w-full" />;
  const handed = new Map(data.handovers.map((h) => [`${h.jamaahDataId}:${h.itemId}`, h]));

  return (
    <Card>
      <CardHeader className="space-y-3">
        <div>
          <CardTitle className="text-base">Serah terima perlengkapan</CardTitle>
          <CardDescription>Centang barang yang sudah diterima jamaah. Tanggal dan petugas tercatat otomatis.</CardDescription>
        </div>
        <form
          className="flex max-w-md gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) addItem.mutate();
          }}
        >
          <Input placeholder="Tambah barang, misal: Koper, Ihram, Mukena, Buku Doa" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
          <Button type="submit" variant="outline" disabled={addItem.isPending}>
            <Plus className="h-4 w-4" />
          </Button>
        </form>
      </CardHeader>
      <CardContent className="overflow-x-auto p-0">
        {data.items.length === 0 ? (
          <p className="flex items-center gap-2 px-6 pb-6 text-sm text-muted-foreground">
            <Package2 className="h-4 w-4" /> Tambahkan daftar barang paket ini dulu.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-y bg-gray-50 text-left text-xs text-gray-600">
              <tr>
                <th className="px-6 py-2 font-medium">Jamaah</th>
                {data.items.map((item) => {
                  const count = data.handovers.filter((h) => h.itemId === item.id).length;
                  return (
                    <th key={item.id} className="px-3 py-2 text-center font-medium">
                      <div className="flex items-center justify-center gap-1">
                        {item.name}
                        <button
                          type="button"
                          aria-label={`Hapus ${item.name}`}
                          className="text-gray-400 hover:text-red-600"
                          onClick={() => confirm(`Hapus barang ${item.name} beserta catatan serah terimanya?`) && removeItem.mutate(item.id)}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="tabular-nums text-gray-400">
                        {count}/{data.jamaah.length}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.jamaah.map((j) => (
                <tr key={j.id}>
                  <td className="px-6 py-2">
                    <p className="font-medium text-gray-900">{j.name}</p>
                    <p className="text-xs text-muted-foreground">{j.bookingNumber}</p>
                  </td>
                  {data.items.map((item) => {
                    const h = handed.get(`${j.id}:${item.id}`);
                    return (
                      <td key={item.id} className="px-3 py-2 text-center">
                        <Checkbox
                          checked={Boolean(h)}
                          disabled={toggle.isPending}
                          aria-label={`${item.name} untuk ${j.name}`}
                          title={h ? `Diserahkan ${format(new Date(h.handedAt), "d MMM yyyy HH:mm", { locale: localeId })}${h.handedByName ? ` oleh ${h.handedByName}` : ""}` : undefined}
                          onCheckedChange={(v) => {
                            if (!v && !confirm(`Batalkan tanda serah terima ${item.name} untuk ${j.name}?`)) return;
                            toggle.mutate({ jamaahDataId: j.id, itemId: item.id, handed: Boolean(v) });
                          }}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardContent>
    </Card>
  );
}
