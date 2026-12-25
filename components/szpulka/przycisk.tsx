"use client"

import { useEffect, useRef, useState } from "react"
import { useConsent } from "@/components/consent/consent-provider"
import { KOTWICE, PRZYCISK } from "./ustawienia"
import { zdarzenie } from "./zdarzenie"

/**
 * Główny przycisk strony. Zapisy włączone: „Zapisz się na testy” → formularz.
 * Zapisy wyłączone (domyślnie): „Zobacz, jak montuje” → sekcja „Jak działa”.
 * `miejsce` trafia do zdarzenia szp_cta (np. „start”, „koniec”, „pasek”).
 */
export function Przycisk({ zapisy, miejsce, className = "" }: { zapisy: boolean; miejsce: string; className?: string }) {
  return (
    <a href={`#${zapisy ? KOTWICE.zapis : KOTWICE.kroki}`} onClick={() => zdarzenie("szp_cta", miejsce)} className={`sz-przycisk ${className}`}>
      {zapisy ? PRZYCISK.zapis : PRZYCISK.pokaz}
    </a>
  )
}

/**
 * Przyklejony przycisk na telefonie: po pierwszym ekranie, znika przy sekcji zapisu, klawiaturze i banerze zgód
 * oraz wtedy, gdy zasłoniłby przycisk filmu. Zapisy wyłączone: prowadzi do „Jak działa”, więc od tej sekcji w dół go nie ma.
 */
export function PasekTelefonu({ zapisy }: { zapisy: boolean }) {
  const { state, ready } = useConsent()
  const pasek = useRef<HTMLDivElement>(null)
  const [poza, setPoza] = useState(false)
  const [pisze, setPisze] = useState(false)

  useEffect(() => {
    let klatka = 0
    const licz = () => {
      klatka = 0
      const wysokosc = pasek.current?.offsetHeight
      if (!wysokosc) return // komputer: paska nie ma
      const widac = (el: Element | null) => {
        const r = el?.getBoundingClientRect()
        return !!r && r.height > 0 && r.bottom > 0 && r.top < innerHeight
      }
      // Przycisk filmu bywa dorysowany dopiero, gdy film rusza, więc liczy się jego stałe miejsce: 44 px, 8 px nad dołem filmu albo u góry wiersza pod filmem.
      const naPrzycisku = (film: Element) => {
        const wiersz = film.nextElementSibling?.matches(".sz-film-wiersz") ? film.nextElementSibling : null
        const dol = wiersz ? wiersz.getBoundingClientRect().top + 44 : film.getBoundingClientRect().bottom - 8
        return dol > innerHeight - wysokosc && dol - 44 < innerHeight
      }
      const kroki = zapisy ? null : document.getElementById(KOTWICE.kroki)
      setPoza(
        !widac(document.querySelector("[data-sekcja=start]")) &&
        !widac(document.getElementById(KOTWICE.zapis)) &&
        !widac(document.querySelector("[data-stopka]")) &&
        !(kroki && kroki.getBoundingClientRect().top < innerHeight) &&
        ![...document.querySelectorAll(".szpulka .sz-film")].some(naPrzycisku),
      )
    }
    const plan = () => { klatka ||= requestAnimationFrame(licz) }
    plan()
    addEventListener("scroll", plan, { passive: true })
    addEventListener("resize", plan)
    const fokus = () => setPisze(!!document.activeElement?.matches("input, textarea, select"))
    document.addEventListener("focusin", fokus)
    document.addEventListener("focusout", fokus)
    return () => {
      cancelAnimationFrame(klatka)
      removeEventListener("scroll", plan)
      removeEventListener("resize", plan)
      document.removeEventListener("focusin", fokus)
      document.removeEventListener("focusout", fokus)
    }
  }, [zapisy])

  const widoczny = poza && !pisze && ready && !!state
  return (
    <div ref={pasek} className="sz-pasek" data-widoczny={widoczny} inert={!widoczny}>
      <Przycisk zapisy={zapisy} miejsce="pasek" />
    </div>
  )
}
