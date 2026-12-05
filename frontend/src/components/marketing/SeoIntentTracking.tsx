"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const ID = "G-N161C0WD6B";
type Intent = "view_package" | "click_whatsapp" | "click_registration";
type AnalyticsWindow = Window & {
  gtag?: (...args: unknown[]) => void;
  "ga-disable-G-N161C0WD6B"?: boolean;
};

function canTrack(): boolean {
  try {
    const w = window as AnalyticsWindow;
    return window.localStorage.getItem("sq_analytics_consent_v1") === "granted"
      && !!document.getElementById("sq-google-tag-loader")
      && typeof w.gtag === "function"
      && !w["ga-disable-G-N161C0WD6B"];
  } catch {
    return false;
  }
}
function packageId(): number | undefined {
  const raw = document.querySelector("[data-sq-package-id]")?.getAttribute("data-sq-package-id");
  if (!raw || !/^[1-9][0-9]{0,9}$/.test(raw)) return undefined;
  return Number(raw);
}
function pageKind(path: string): string {
  if (path === "/") return "home";
  if (path === "/paket") return "package_list";
  if (path.startsWith("/paket/") && packageId()) return "package_detail";
  if (path === "/artikel" || path.startsWith("/artikel/")) return "article";
  return "other";
}
function send(event: Intent, path: string): boolean {
  if (!canTrack()) return false;
  const w = window as AnalyticsWindow;
  const id = packageId();
  // Never forward link URLs, WhatsApp text, user identifiers, or arbitrary query values.
  const params: Record<string, string | number> = {
    send_to: ID,
    sq_page_type: pageKind(path),
    page_location: "https://sahabatqolbu.com" + (pageKind(path) === "package_detail" || pageKind(path) === "package_list" ? "/paket" : pageKind(path) === "article" ? "/artikel" : "/"),
    page_referrer: "",
  };
  if (id !== undefined) params.sq_package_id = id;
  w.gtag?.("event", event, params);
  return true;
}

export default function SeoIntentTracking() {
  const pathname = usePathname();
  const lastView = useRef<string | null>(null);
  useEffect(() => {
    if (!pathname) return;
    function trackView() {
      if (!pathname) return;
      const id = packageId();
      if (!pathname.startsWith("/paket/") || !id) {
        lastView.current = null;
        return;
      }
      const key = pathname + ":" + id;
      if (lastView.current !== key && send("view_package", pathname)) lastView.current = key;
    }
    const onClick = (event: MouseEvent) => {
      if (!pathname || !event.isTrusted || !(event.target instanceof Element)) return;
      const anchor = event.target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      let url: URL;
      try { url = new URL(anchor.href); } catch { return; }
      if (url.protocol !== "https:") return;
      if (["wa.me", "api.whatsapp.com", "web.whatsapp.com"].includes(url.hostname)) {
        send("click_whatsapp", pathname);
      } else if (url.hostname === "dashboard.sahabatqolbu.com" && url.pathname === "/daftar-paket") {
        send("click_registration", pathname);
      }
    };
    trackView();
    window.addEventListener("sq-analytics-ready", trackView);
    window.addEventListener("sq-analytics-consent-change", trackView);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("sq-analytics-ready", trackView);
      window.removeEventListener("sq-analytics-consent-change", trackView);
      document.removeEventListener("click", onClick, true);
    };
  }, [pathname]);
  return null;
}
