import type { Metadata } from "next"
import Link from "next/link"
import { NotePage, primaryBtn, secondaryLink } from "@/components/audyt/note-page"
import { SELLER } from "@/lib/mf/config"

export const metadata: Metadata = { title: "Wypisz się z listy | Wiktoria Skopek", robots: { index: false, follow: false } }

const STAN: Record<string, { title: string; text: string }> = {
  ok: { title: "Wypisano z listy", text: "Nie wyślemy Ci już maili z tej listy. Jeśli zmienisz zdanie, możesz zapisać się ponownie." },
  link: { title: "Ten link nie działa", text: `Otwórz link z maila jeszcze raz albo napisz na ${SELLER.email}, a wypiszemy Cię ręcznie.` },
  limit: { title: "Za dużo prób naraz", text: "Odczekaj kilka minut i spróbuj ponownie." },
  blad: { title: "Nie udało się wypisać", text: `Spróbuj ponownie za chwilę albo napisz na ${SELLER.email}, a wypiszemy Cię ręcznie.` },
}

export default async function Wypis({ searchParams }: { searchParams: Promise<{ t?: string; s?: string }> }) {
  const sp = await searchParams
  const t = String(sp.t ?? "").slice(0, 100)
  const m = STAN[String(sp.s ?? "")] ?? (t ? null : STAN.link)
  if (m) return <NotePage title={m.title}><p role="status">{m.text}</p><Link href="/" className={secondaryLink}>Wróć na stronę główną</Link></NotePage>
  return (
    <NotePage title="Wypisać Cię z listy?">
      <p>Nie dostaniesz już maili o starcie sprzedaży MontageFrames ani nowości i ofert z tej listy.</p>
      <form method="post" action="/api/mf/lista/wypis" className="mt-2">
        <input type="hidden" name="t" value={t} />
        <button className={primaryBtn}>Tak, wypisz mnie</button>
      </form>
    </NotePage>
  )
}
