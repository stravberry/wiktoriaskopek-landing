import { NextResponse, type NextRequest } from "next/server"
import { clientIp, rateLimited } from "@/lib/mf/server"
import { zapis } from "@/components/szpulka/zapis/teksty"
import { poprawnyToken, wypiszZListy } from "../_serwer"

export const dynamic = "force-dynamic"
const no = (error: string, status: number) => NextResponse.json({ error }, { status })

// Przycisk na stronie (JSON) albo jedno kliknięcie w programie pocztowym (?t=). Działa także przy wyłączonych zapisach.
export async function POST(request: NextRequest) {
  if (!process.env.DATABASE_URL) return no(zapis.bledy.zapis, 503)
  if (rateLimited(`szpulka-wypis:${clientIp(request.headers)}`, 20, 10 * 60_000)) return no(zapis.bledy.zapis, 429)
  const t = request.nextUrl.searchParams.get("t") ?? (await request.json().catch(() => null))?.token
  if (!poprawnyToken(t)) return no(zapis.nieMa, 404)
  try {
    return (await wypiszZListy(t)) ? NextResponse.json({ ok: true }) : no(zapis.nieMa, 404)
  } catch (e) {
    console.error("[szpulka] wypis:", e instanceof Error ? e.message : e)
    return no(zapis.bledy.zapis, 500)
  }
}
