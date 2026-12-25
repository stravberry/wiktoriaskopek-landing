import { NextResponse, type NextRequest } from "next/server"
import { CLIENT_EVENTS, cleanProps, isAnonymousEvent, logEvent } from "@/lib/mf/events"
import { clientIp, currentBuyer, mfEnv, rateLimited, statsConsent } from "@/lib/mf/server"

export const dynamic = "force-dynamic"

// POST /api/mf/event {event, props}: zdarzenia z przeglądarki (kliknięcia „Kup”, okienko zakupu). Bez identyfikatora urządzenia.
// Zapis tylko przy zgodzie na statystyki z obecnej wersji banera (np. karta otwarta ze starą wersją strony nic nie zapisze).
// Czyszczenie po 14 miesiącach: lib/mf/retention.ts (zadanie w /api/audyt/cron).
export async function POST(request: NextRequest) {
  if (mfEnv().disabled) return new NextResponse(null, { status: 204 })
  if (!statsConsent(request)) return new NextResponse(null, { status: 204 })
  if (rateLimited(`event:${clientIp(request.headers)}`, 60, 60_000)) return new NextResponse(null, { status: 429 })
  const body = await request.json().catch(() => ({}))
  if (!CLIENT_EVENTS.includes(body?.event)) return NextResponse.json({ error: "unknown event" }, { status: 400 })
  await logEvent(body.event, cleanProps(body.props), isAnonymousEvent(body.event) ? null : await currentBuyer())
  return new NextResponse(null, { status: 204 })
}
