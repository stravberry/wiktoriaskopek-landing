"use client"

import { hasAnalyticsConsent, trackEvent } from "@/components/consent/consent-provider"

// Nazwy muszą też być na liście CLIENT_EVENTS w lib/mf/events.ts (część C), inaczej serwer je odrzuca.
export type Zdarzenie = "szp_cta" | "szp_tab" | "szp_demo" | "szp_form_start" | "szp_signup" | "szp_faq"

/**
 * Własny dziennik zdarzeń (serwer) i Vercel Analytics, oba tylko po zgodzie na statystyki. Bez danych osobowych.
 * Bez zgody nie odczytujemy nawet typu urządzenia, nic nie wysyłamy i niczego nie odkładamy na później.
 */
export function zdarzenie(event: Zdarzenie, placement?: string) {
  if (!hasAnalyticsConsent()) return
  const props: Record<string, string> = { device: window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop" }
  if (placement) props.placement = placement
  const body = JSON.stringify({ event, props })
  if (!navigator.sendBeacon?.("/api/mf/event", new Blob([body], { type: "application/json" }))) {
    fetch("/api/mf/event", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {})
  }
  trackEvent(event, props)
}
