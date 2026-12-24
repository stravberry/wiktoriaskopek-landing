import type React from "react"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Bricolage_Grotesque } from "next/font/google"
import "./szpulka.css"
import { SELLER } from "@/lib/mf/config"
import CookieSettingsLink from "@/components/mf/cookie-settings-link"
import { KOTWICE, NAZWA, SCIEZKA } from "@/components/szpulka/ustawienia"

// Nagłówki: Bricolage Grotesque (SIL Open Font License 1.1, polskie znaki sprawdzone). Tekst: krój systemowy.
const bricolage = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], display: "swap", variable: "--sz-naglowek" })

const MENU = [
  { href: `#${KOTWICE.zastosowania}`, nazwa: "Co zrobisz" },
  { href: `#${KOTWICE.kroki}`, nazwa: "Jak działa" },
  { href: `#${KOTWICE.pytania}`, nazwa: "Pytania" },
]

export default async function SzpulkaLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (lang !== "pl") notFound()
  return (
    <div className={`${bricolage.variable} szpulka`}>
      <header className="sz-siatka sz-menu">
        <Link href={SCIEZKA} className="sz-nazwa">
          <Image src="/szpulka/kulka.png" alt="" width={32} height={32} unoptimized priority />
          {NAZWA.m}
        </Link>
        <nav aria-label="Sekcje strony">
          {MENU.map((m) => <a key={m.href} href={m.href}>{m.nazwa}</a>)}
        </nav>
      </header>
      {children}
      <footer className="sz-ciemna sz-stopka" data-stopka>
        <div className="sz-siatka">
          <span className="sz-stopka-nazwa">{NAZWA.m}</span>
          <a href={`mailto:${SELLER.email}`}>{SELLER.email}</a>
          <Link href="/polityka-prywatnosci">Polityka prywatności</Link>
          <CookieSettingsLink />
        </div>
      </footer>
    </div>
  )
}
