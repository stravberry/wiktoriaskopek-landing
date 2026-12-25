import { NextResponse, type NextRequest } from "next/server"
import { sql } from "@/lib/mf/db"
import { zapiszNaListe } from "@/lib/mf/lista"
import { ipHash } from "@/lib/mf/server"

export const dynamic = "force-dynamic"

// POST /api/mf/lista {email, marketing}: zapis „daj znać, gdy sprzedaż ruszy” (sklep w trybie testowym, S2).
// Bez wysyłki maila (żadnego bombardowania cudzych skrzynek).
export async function POST(request: NextRequest) {
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Zapis chwilowo niedostępny." }, { status: 503 })
  const b = await request.json().catch(() => ({}))
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase().slice(0, 200) : ""
  if (!/^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ error: "Podaj poprawny e-mail." }, { status: 400 })
  if (b.marketing !== true) return NextResponse.json({ error: "Zaznacz zgodę na maila o starcie sprzedaży." }, { status: 400 })
  if ((await zapiszNaListe(sql(), email, ipHash(request.headers))) === "limit") return NextResponse.json({ error: "Zbyt wiele zapisów. Spróbuj za godzinę." }, { status: 429 })
  return NextResponse.json({ ok: true })
}
