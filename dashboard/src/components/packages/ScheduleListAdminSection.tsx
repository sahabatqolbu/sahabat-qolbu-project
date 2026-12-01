"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Loader2, Trash2 } from "lucide-react";
import { StatusPill } from "@/components/ui/status-pill";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { packageScheduleService, type PackageScheduleList } from "@/services/packageScheduleService";

const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const monthLabel = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return m ? `${MONTHS[m - 1]} ${y}` : ym;
};

export default function ScheduleListAdminSection({ readOnly = false }: { readOnly?: boolean }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["package-schedule-lists"], queryFn: packageScheduleService.getAll });
  const remove = useMutation({
    mutationFn: packageScheduleService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["package-schedule-lists"] });
      toast({ title: "Daftar jadwal berhasil dihapus" });
    },
    onError: (error: any) => toast({ variant: "destructive", title: "Gagal menghapus", description: error.response?.data?.message }),
  });
  const lists: PackageScheduleList[] = query.data?.data?.lists || [];

  // API sudah urut bulan terbaru dulu; kelompokkan per bulan tanpa mengubah urutan itu.
  const groups = lists.reduce<{ month: string; lists: PackageScheduleList[] }[]>((acc, list) => {
    const last = acc[acc.length - 1];
    if (last && last.month === list.month) last.lists.push(list);
    else acc.push({ month: list.month, lists: [list] });
    return acc;
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daftar jadwal bulanan</CardTitle>
        <CardDescription>Jadwal ringkas dengan pilihan tanggal, hotel, maskapai, rute, dan harga kamar.</CardDescription>
      </CardHeader>
      <CardContent>
        {query.isLoading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div> : lists.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center text-sm text-gray-500">Belum ada daftar jadwal bulanan.</div>
        ) : (
          <div className="overflow-hidden rounded-lg border">
            {groups.map((group) => (
              <section key={group.month}>
                <h3 className="flex items-center justify-between border-b bg-gray-50 px-4 py-2 text-xs font-medium text-gray-600">
                  {monthLabel(group.month)}
                  <span className="font-normal text-gray-400 tabular-nums">{group.lists.length} daftar</span>
                </h3>
                <ul className="divide-y border-b last:border-b-0">
                  {group.lists.map((list) => (
                    <li key={list.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-900">{list.name}</p>
                        <p className="mt-0.5 text-xs text-gray-500 tabular-nums">{list.items.length} jadwal keberangkatan</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <StatusPill tone={list.isPublished ? "green" : "gray"}>{list.isPublished ? "Publik" : "Draft"}</StatusPill>
                        {!list.isActive ? <StatusPill>Nonaktif</StatusPill> : null}
                        <Button asChild variant="ghost" size="sm"><Link href={`/admin/packages/schedules/${list.id}/edit`}><Edit className="h-4 w-4" />Edit</Link></Button>
                        {!readOnly ? <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" disabled={remove.isPending} onClick={() => { if (window.confirm(`Hapus ${list.name}?`)) remove.mutate(Number(list.id)); }}><Trash2 className="h-4 w-4" />Hapus</Button> : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
