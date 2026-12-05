"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";

const KEY = "sq_analytics_consent_v1";
const CHANGED = "sq-analytics-consent-change";
const SCRIPT_ID = "sq-google-tag-loader";
type Choice = "granted" | "denied" | null;
type GoogleWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  "ga-disable-G-N161C0WD6B"?: boolean;
};
let fallbackChoice: Choice = null;

function readChoice(): Choice {
  try {
    const value = window.localStorage.getItem(KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return fallbackChoice;
  }
}
function serverChoice(): Choice { return null; }
function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGED, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CHANGED, notify);
  };
}
function storeChoice(value: Exclude<Choice, null>) {
  fallbackChoice = value;
  try { window.localStorage.setItem(KEY, value); } catch { /* session-only fallback */ }
  window.dispatchEvent(new Event(CHANGED));
}
const denied = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
} as const;
function stopGoogleAnalytics() {
  const w = window as GoogleWindow;
  w["ga-disable-G-N161C0WD6B"] = true;
  w.gtag?.("consent", "update", denied);
}

export default function AnalyticsConsent({ src }: { src: string }) {
  const choice = useSyncExternalStore(subscribe, readChoice, serverChoice);
  const [settingsOpen, setSettingsOpen] = useState(false);
  useEffect(() => {
    const w = window as GoogleWindow;
    const loaded = document.getElementById(SCRIPT_ID);
    if (choice !== "granted") {
      if (loaded) {
        stopGoogleAnalytics();
        window.location.reload();
      }
      return;
    }
    if (loaded) return;
    w["ga-disable-G-N161C0WD6B"] = false;
    w.dataLayer = w.dataLayer || [];
    if (!w.gtag) {
      w.gtag = function (...args: unknown[]) {
        void args;
        // Google tag expects the original arguments object in dataLayer.
        // eslint-disable-next-line prefer-rest-params
        w.dataLayer?.push(arguments);
      };
    }
    w.gtag("consent", "default", denied);
    w.gtag("consent", "update", { ...denied, analytics_storage: "granted" });
    w.gtag("set", "allow_google_signals", false);
    w.gtag("set", "allow_ad_personalization_signals", false);
    w.gtag("js", new Date());
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = src;
    document.head.appendChild(script);
    window.dispatchEvent(new Event("sq-analytics-ready"));
  }, [choice, src]);

  function choose(value: Exclude<Choice, null>) {
    if (value === "denied" && choice === "granted") stopGoogleAnalytics();
    storeChoice(value);
    setSettingsOpen(false);
  }

  if (choice !== null && !settingsOpen) {
    return (
      <button type="button" onClick={() => setSettingsOpen(true)}
        className="fixed bottom-2 left-2 z-40 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 shadow-sm">
        Privasi analitik
      </button>
    );
  }
  return (
    <section aria-label="Pilihan privasi analitik" className="fixed bottom-3 left-3 z-50 max-w-[calc(100%-1.5rem)] rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-800 shadow-lg sm:max-w-sm">
      <p className="mb-1 font-semibold">Pilihan privasi analitik</p>
      <p className="mb-3">Dengan izin Anda, kami menggunakan Google Analytics untuk mengukur kunjungan dan meningkatkan website. Anda tetap dapat menggunakan website tanpa mengizinkan analitik. <Link className="underline" href="/kebijakan-privasi">Kebijakan privasi</Link>.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => choose("denied")} className="rounded-md border border-slate-500 px-3 py-2 font-medium">Tolak analitik</button>
        <button type="button" onClick={() => choose("granted")} className="rounded-md bg-slate-900 px-3 py-2 font-medium text-white">Izinkan analitik</button>
      </div>
    </section>
  );
}
