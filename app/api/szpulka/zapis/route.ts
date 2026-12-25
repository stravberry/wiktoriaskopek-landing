import { NextResponse, type NextRequest } from "next/server"
import { parseUtm } from "@/lib/mf/core"
import { clientIp, ipHash, rateLimited, statsConsent } from "@/lib/mf/server"
import { verifyTurnstile } from "@/lib/turnstile"
import { zapis, ZGODA } from "@/components/szpulka/zapis/teksty"
import { ZASTOSOWANIA } from "@/components/szpulka/ustawienia"
import { serwerGotowy, zapisz } from "../_serwer"

export const dynamic = "force-dynamic"
const no = (error: string, status: number) => NextResponse.json({ error }, { status })

export async function POST(request: NextRequest) {
  if (!serwerGotowy()) return no(zapis.bledy.zapis, 503)
  const ip = clientIp(request.headers)
  if (rateLimited(`szpulka:${ip}`, 5, 10 * 60_000)) return no(zapis.bledy.zapis, 429)
  const b = await request.json().catch(() => null)
  const email = String(b?.email ?? "").trim().toLowerCase().slice(0, 200)
  if (!/^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(email)) return no(zapis.bledy.email, 400)
  if (b?.zgoda !== true || b?.wersja !== ZGODA.wersja) return no(zapis.bledy.zgoda, 400)
  const t = await verifyTurnstile(b.turnstileToken, ip)
  if (!t.ok) return no(t.error, t.status)
  const cel = ZASTOSOWANIA.find((c) => c.id === b.cel)?.id ?? null
  try {
    const r = await zapisz({ email, cel, utm: statsConsent(request) ? parseUtm(b.utm) : {}, ipHash: ipHash(request.headers) })
    return r === "ok" ? NextResponse.json({ ok: true }) : no(zapis.bledy.zapis, 429)
  } catch (e) {
    console.error("[szpulka] zapis:", e instanceof Error ? e.message : e)
    return no(zapis.bledy.zapis, 500)
  }
}
