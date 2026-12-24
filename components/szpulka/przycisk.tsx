"use client"

import { useEffect, useState } from "react"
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

/** Przyklejony przycisk na telefonie: po pierwszym ekranie, znika przy sekcji zapisu, klawiaturze i banerze zgód. */
export function PasekTelefonu({ zapisy }: { zapisy: boolean }) {
  const { state, ready } = useConsent()
  const [poza, setPoza] = useState(false)
  const [pisze, setPisze] = useState(false)

  useEffect(() => {
    const zaslania = new Map<Element, boolean>()
    const io = new IntersectionObserver((wpisy) => {
      for (const w of wpisy) zaslania.set(w.target, w.isIntersecting)
      setPoza(![...zaslania.values()].some(Boolean))
    })
    const cele = [document.querySelector("[data-sekcja=start]"), document.getElementById(KOTWICE.zapis), document.querySelector("[data-stopka]")]
    // Gdy przycisk prowadzi do „Jak działa”, pasek nie zasłania też tej sekcji.
    if (!zapisy) cele.push(document.getElementById(KOTWICE.kroki))
    for (const c of cele) if (c) io.observe(c)
    const fokus = () => setPisze(!!document.activeElement?.matches("input, textarea, select"))
    document.addEventListener("focusin", fokus)
    document.addEventListener("focusout", fokus)
    return () => {
      io.disconnect()
      document.removeEventListener("focusin", fokus)
      document.removeEventListener("focusout", fokus)
    }
  }, [zapisy])

  const widoczny = poza && !pisze && ready && !!state
  return (
    <div className="sz-pasek" data-widoczny={widoczny} inert={!widoczny}>
      <Przycisk zapisy={zapisy} miejsce="pasek" />
    </div>
  )
}
