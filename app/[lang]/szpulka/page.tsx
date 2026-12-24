import type { Metadata } from "next"
import { SITE } from "@/lib/seo"
import { PasekTelefonu } from "@/components/szpulka/przycisk"
import { HASLO, NAZWA, SCIEZKA, ZDANIE, zapisyWlaczone } from "@/components/szpulka/ustawienia"
import { Start } from "@/components/szpulka/start/start"
import { Zastosowania } from "@/components/szpulka/pokaz/zastosowania"
import { Kroki } from "@/components/szpulka/pokaz/kroki"
import { Ujecia } from "@/components/szpulka/pokaz/ujecia"
import { Kontrola } from "@/components/szpulka/pokaz/kontrola"
import { Style } from "@/components/szpulka/style/style"
import { Reszta } from "@/components/szpulka/style/reszta"
import { Pytania } from "@/components/szpulka/zapis/pytania"
import { Zapis } from "@/components/szpulka/zapis/zapis"

const TYTUL = `${NAZWA.m}: AI montuje film z Twoich nagrań`

// noindex do decyzji Wiktorii o publikacji; strony nie ma też w mapie strony, menu ani llms.txt.
export const metadata: Metadata = {
  title: { absolute: TYTUL },
  description: ZDANIE,
  robots: { index: false, follow: false },
  alternates: { canonical: `${SITE}${SCIEZKA}` },
  openGraph: { title: TYTUL, description: HASLO, url: `${SITE}${SCIEZKA}`, locale: "pl_PL", type: "website" },
  twitter: { card: "summary", title: TYTUL, description: HASLO },
}

export default function SzpulkaPage() {
  const zapisy = zapisyWlaczone()
  return (
    <>
      <Start zapisy={zapisy} />
      <Zastosowania />
      <Kroki />
      <Ujecia />
      <Kontrola />
      <Style />
      <Reszta />
      <Pytania />
      <Zapis zapisy={zapisy} />
      <PasekTelefonu zapisy={zapisy} />
    </>
  )
}
