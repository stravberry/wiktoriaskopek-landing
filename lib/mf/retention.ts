import type postgres from "postgres"
import { sql } from "./db.ts"

/**
 * Retencja dziennika zdarzeń i źródeł wejścia: 14 miesięcy (polityka prywatności, sekcja 5).
 * Woła ją zadanie z bazy (pg_cron „audyt-ig”, co 10 min) przez /api/audyt/cron, więc nie zależy od ruchu na stronie.
 * Czyścimy raz na dobę, w godzinie 3 UTC: kilka wywołań w tej godzinie to zapas na wypadek błędu jednego z nich.
 */
export const RETENTION_HOUR_UTC = 3

export async function cleanEventLog(now = new Date(), conn?: postgres.Sql) {
  if (now.getUTCHours() !== RETENTION_HOUR_UTC) return null
  try {
    const db = conn ?? sql()
    const a = await db`delete from mf_events where ts < now() - interval '14 months'`
    const b = await db`delete from mf_attribution where created_at < now() - interval '14 months'`
    return { zdarzenia: a.count, zrodla: b.count }
  } catch (e) {
    console.error("[mf] retention failed:", e instanceof Error ? e.message : e)
    return { blad: true }
  }
}
