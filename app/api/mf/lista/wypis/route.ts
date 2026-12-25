import { NextResponse, type NextRequest } from "next/server"
import { sql } from "@/lib/mf/db"
import { wypiszZListy } from "@/lib/mf/lista"
import { clientIp, origin, rateLimited, secret } from "@/lib/mf/server"

export const dynamic = "force-dynamic"

// Cofnięcie zgody z listy oczekujących: przycisk na /lista/wypis (formularz) albo jedno kliknięcie w programie pocztowym (List-Unsubscribe-Post, ?t=).
export async function POST(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("t")
  const odp = (stan: "ok" | "link" | "limit" | "blad", status: number) =>
    q ? new NextResponse(stan, { status }) : NextResponse.redirect(`${origin()}/lista/wypis?s=${stan}`, 303)
  if (rateLimited(`mf-lista-wypis:${clientIp(request.headers)}`, 20, 10 * 60_000)) return odp("limit", 429)
  const t = q ?? (await request.formData().catch(() => null))?.get("t")
  try {
    return (await wypiszZListy(sql(), t, secret())) ? odp("ok", 200) : odp("link", 404)
  } catch (e) {
    console.error("[mf] wypis z listy:", e instanceof Error ? e.message : e)
    return odp("blad", 500)
  }
}
