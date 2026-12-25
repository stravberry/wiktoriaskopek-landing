// Źródło wejścia w przeglądarce (audyt Ecom 2, pkt 4): first-touch w sessionStorage, bez ciasteczek.
// Tylko po zgodzie na statystyki: bez niej niczego nie czytamy (ani adresu, ani pamięci karty) i niczego nie zapisujemy.
// Zapis robi sklep (UtmCapture); przekazujemy do /api/mf/trial/start, /api/mf/checkout i /api/audyt.
// Po odmowie i po wycofaniu zgody wpis usuwa components/consent/consent-provider.tsx (STATS_KEYS).
import { hasAnalyticsConsent } from "@/components/consent/consent-provider"

const KEY = "mf_utm"
const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"]

function fromUrl(): Record<string, string> {
  const q = new URLSearchParams(window.location.search)
  const u: Record<string, string> = {}
  for (const k of KEYS) {
    const v = q.get(k)
    if (v) u[k] = v.slice(0, 200)
  }
  return u
}

export function captureUtm() {
  if (!hasAnalyticsConsent()) return
  try {
    if (sessionStorage.getItem(KEY)) return
    const u = fromUrl()
    if (Object.keys(u).length) sessionStorage.setItem(KEY, JSON.stringify(u))
  } catch {}
}

/** First-touch z tej karty albo UTM z bieżącego adresu (bez zapisu: poza sklepem nie używamy pamięci karty). Bez zgody: {}. */
export function getUtm(): Record<string, string> {
  if (!hasAnalyticsConsent()) return {}
  try {
    const raw = JSON.parse(sessionStorage.getItem(KEY) || "null")
    return raw && typeof raw === "object" ? raw : fromUrl()
  } catch {
    return {}
  }
}

/** Do dziennika zdarzeń: bez fbclid (długi identyfikator), tylko znacznik, że był. */
export function utmForEvents(): Record<string, string> {
  const { fbclid, ...rest } = getUtm()
  return fbclid ? { ...rest, ref: "fbclid" } : rest
}
