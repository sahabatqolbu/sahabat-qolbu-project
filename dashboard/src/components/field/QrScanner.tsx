"use client";

import { useEffect, useRef, useState } from "react";
import { BrowserQRCodeReader, type IScannerControls } from "@zxing/browser";

// Calls onCode once per detected code; the same code is ignored for a few seconds so one koper is not sent twice.
export function QrScanner({ onCode }: { onCode: (code: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onCodeRef = useRef(onCode);
  const lastRef = useRef<{ code: string; at: number }>({ code: "", at: 0 });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onCodeRef.current = onCode;
  }, [onCode]);

  useEffect(() => {
    let controls: IScannerControls | undefined;
    let cancelled = false;
    const reader = new BrowserQRCodeReader();
    reader
      .decodeFromConstraints({ video: { facingMode: "environment" } }, videoRef.current!, (result) => {
        if (!result) return;
        const code = result.getText();
        const now = Date.now();
        if (code === lastRef.current.code && now - lastRef.current.at < 3000) return;
        lastRef.current = { code, at: now };
        onCodeRef.current(code);
      })
      .then((c) => {
        if (cancelled) c.stop();
        else controls = c;
      })
      .catch(() => setError("Kamera tidak bisa dibuka. Izinkan akses kamera, atau ketik/scan kode di kolom bawah."));
    return () => {
      cancelled = true;
      controls?.stop();
    };
  }, []);

  return (
    <div className="overflow-hidden rounded-xl border bg-gray-900">
      {error ? (
        <p className="p-6 text-center text-sm text-gray-200">{error}</p>
      ) : (
        <video ref={videoRef} className="aspect-[4/3] w-full object-cover" muted playsInline />
      )}
    </div>
  );
}
