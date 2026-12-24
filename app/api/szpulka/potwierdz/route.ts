import { NextResponse, type NextRequest } from "next/server"
import { clientIp, rateLimited } from "@/lib/mf/server"
import { SPRZET, zapis } from "@/components/szpulka/zapis/teksty"
import { poprawnyToken, potwierdzZapis } from "../_serwer"

export const dynamic = "force-dynamic"
const no = (error: string, status: number) => NextResponse.json({ error }, { status })

// Tylko POST z przycisku: skaner poczty otwierający link niczego nie potwierdzi.
export async function POST(request: NextRequest) {
  if (!process.env.DATABASE_URL) return no(zapis.bledy.zapis, 503)
  if (rateLimited(`szpulka-ok:${clientIp(request.headers)}`, 20, 10 * 60_000)) return no(zapis.bledy.zapis, 429)
  const b = await request.json().catch(() => null)
  if (!poprawnyToken(b?.token)) return no(zapis.zlyLink, 404)
  const sprzet = SPRZET.find((s) => s.id === b.sprzet)?.id ?? null
  try {
    return (await potwierdzZapis(b.token, sprzet)) ? NextResponse.json({ ok: true }) : no(zapis.zlyLink, 404)
  } catch (e) {
    console.error("[szpulka] potwierdz:", e instanceof Error ? e.message : e)
    return no(zapis.bledy.zapis, 500)
  }
}
