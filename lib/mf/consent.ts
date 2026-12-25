// Zapisany wybór z banera (ciasteczko ws_consent). Wspólne dla przeglądarki (consent-provider) i serwera (kasa).
import { BANNER_VERSION } from "./config.ts"

export const CONSENT_COOKIE = "ws_consent"
export type ConsentState = { id: string; v: string; analytics: boolean; marketing: boolean; external: boolean; t: number }

/** Wybór z odkodowanej treści ciasteczka. Zgoda na inną wersję banera = brak wyboru, więc pytamy ponownie. */
export function parseConsent(raw: string | null | undefined): ConsentState | null {
  if (!raw) return null
  try {
    const s = JSON.parse(raw) as ConsentState | null
    return s?.v === BANNER_VERSION ? s : null
  } catch {
    return null
  }
}
