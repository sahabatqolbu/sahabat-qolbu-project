"use client";

import { use, useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { ArrowLeft, CheckCircle2, CircleAlert, Undo2 } from "lucide-react";
import { apiError, fieldOpsService } from "@/services/fieldOpsService";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { QrScanner } from "@/components/field/QrScanner";

type Feedback = { ok: boolean; text: string };

export default function CheckpointScanPage({ params }: { params: Promise<{ id: string; checkpointId: string }> }) {
  const { id, checkpointId: cid } = use(params);
  const checkpointId = Number.parseInt(cid, 10);
  const qc = useQueryClient();
  const key = ["field-checkpoint", checkpointId];
  const [manual, setManual] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [filter, setFilter] = useState<"missing" | "all">("missing");
  const busy = useRef(false);
  const { data, isLoading } = useQuery({ queryKey: key, queryFn: () => fieldOpsService.getCheckpoint(checkpointId) });

  const submit = useCallback(
    async (code: string) => {
      if (!code.trim() || busy.current) return;
      busy.current = true;
      try {
        const r = await fieldOpsService.scan(checkpointId, code);
        setFeedback({ ok: true, text: r.alreadyScanned ? `${r.code} (${r.name}) sudah discan tadi` : `${r.code} · ${r.name}` });
        navigator.vibrate?.(80);
        qc.invalidateQueries({ queryKey: key });
      } catch (e) {
        setFeedback({ ok: false, text: apiError(e, "Gagal mencatat scan") });
        navigator.vibrate?.([60, 60, 60]);
      } finally {
        busy.current = false;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [checkpointId],
  );

  const unscan = useMutation({
    mutationFn: (luggageId: number) => fieldOpsService.unscan(checkpointId, luggageId),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });

  if (isLoading || !data) return <Skeleton className="h-96 w-full" />;
  const scanned = data.luggage.filter((l) => l.scannedAt).length;
  const total = data.luggage.length;
  const names = new Map(data.jamaah.map((j) => [j.id, j]));
  const rows = data.luggage.filter((l) => filter === "all" || !l.scannedAt);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center gap-3">
        <Link href={`/admin/packages/${id}/lapangan`}>
          <Button variant="ghost" size="icon" aria-label="Kembali">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold text-gray-900">{data.checkpoint.location}</h1>
          <p className="text-sm text-muted-foreground">
            {format(new Date(data.checkpoint.checkpointAt), "EEEE, d MMM yyyy · HH:mm", { locale: localeId })} · {data.package?.name}
          </p>
        </div>
        <p className={`ml-auto text-lg font-semibold tabular-nums ${total && scanned >= total ? "text-emerald-700" : "text-gray-900"}`}>
          {scanned}/{total}
        </p>
      </div>

      <QrScanner onCode={submit} />

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <CircleAlert className="h-4 w-4 shrink-0" />}
          {feedback.text}
        </div>
      )}

      {/* Handheld scanners type the code and press Enter, so this also covers them. */}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit(manual);
          setManual("");
        }}
      >
        <Input placeholder="Ketik / scan kode koper (SQK-...)" value={manual} onChange={(e) => setManual(e.target.value)} autoCapitalize="characters" />
        <Button type="submit" variant="outline">
          Catat
        </Button>
      </form>

      <Card>
        <CardContent className="p-0">
          <div className="flex gap-1 border-b p-2">
            <Button size="sm" variant={filter === "missing" ? "secondary" : "ghost"} onClick={() => setFilter("missing")}>
              Belum discan ({total - scanned})
            </Button>
            <Button size="sm" variant={filter === "all" ? "secondary" : "ghost"} onClick={() => setFilter("all")}>
              Semua ({total})
            </Button>
          </div>
          {rows.length === 0 && (
            <p className="p-4 text-sm text-muted-foreground">{total ? "Semua koper sudah discan." : "Belum ada koper terdaftar di paket ini."}</p>
          )}
          <ul className="divide-y">
            {rows.map((l) => {
              const j = names.get(l.jamaahDataId);
              return (
                <li key={l.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                  <span className={`size-2 shrink-0 rounded-full ${l.scannedAt ? "bg-emerald-500" : "bg-gray-300"}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-gray-900">{j?.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {l.code}
                      {j?.phone ? ` · ${j.phone}` : ""}
                    </p>
                  </div>
                  {l.scannedAt ? (
                    <>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(l.scannedAt), "HH:mm")}
                        {l.scannedByName ? ` · ${l.scannedByName}` : ""}
                      </span>
                      <Button size="icon" variant="ghost" aria-label={`Batalkan scan ${l.code}`} onClick={() => unscan.mutate(l.id)}>
                        <Undo2 className="h-4 w-4 text-gray-400" />
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => submit(l.code)}>
                      Tandai ada
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
