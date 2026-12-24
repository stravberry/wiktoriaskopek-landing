"use client"

import { useEffect, useRef, useState } from "react"
import { Film, useBezRuchu } from "../film"
import { Sekcja } from "../sekcja"
import { MATERIAL_PRZYKLADOWY } from "../ustawienia"
import { PRZYKLADOWE, ujecia as t } from "./teksty"
import "./pokaz.css"

/** Sekcja 4: wybór ujęć (część B). Bez powodów odrzucenia: aplikacja ich nie pokazuje. */
export function Ujecia() {
  const rzad = useRef<HTMLDivElement>(null)
  const bezRuchu = useBezRuchu()
  // "koniec" = stan z serwera i bez skryptów: słabsze przygaszone, wybrany zakreślony.
  const [stan, setStan] = useState<"koniec" | "czeka" | "rusza">("koniec")

  useEffect(() => {
    const el = rzad.current
    if (!el || bezRuchu) return
    let pierwszy = true
    const o = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.6) {
          setStan(pierwszy ? "koniec" : "rusza") // widoczny już przy wejściu na stronę: bez animacji
          o.disconnect()
        } else if (!e.isIntersecting) setStan("czeka")
        pierwszy = false
      },
      { threshold: [0, 0.6] },
    )
    o.observe(el)
    return () => o.disconnect()
  }, [bezRuchu])

  return (
    <Sekcja id="ujecia" scena="jasna" naglowek={t.naglowek}>
      <div ref={rzad} className="sz-kadry" data-stan={stan} tabIndex={0} role="group" aria-label="Siedem ujęć, jedno wybrane">
        {t.kadry.map((src, i) => (
          <figure key={src} data-wybrany={i === t.wybrany} style={{ "--i": i } as React.CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element -- zwykłe kadry z public, bez przeróbek */}
            <img src={src} alt={i === t.wybrany ? `Ujęcie ${i + 1}, wybrane` : `Ujęcie ${i + 1}`} loading="lazy" decoding="async" />
            {i === t.wybrany && (
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M58 6C30 2 6 20 5 48s18 47 46 47 45-21 44-49C94 22 74 7 46 8" />
              </svg>
            )}
          </figure>
        ))}
      </div>
      <div className="sz-panel">
        <div className="sz-okno">
          <Film plik={t.plik} proporcje="16/10" proporcjeTel="4/5" opis={t.opisFilmu} />
        </div>
        <div>
          <p className="sz-duzy">{t.dopisek}</p>
          {PRZYKLADOWE && <p className="sz-drobny">{MATERIAL_PRZYKLADOWY}</p>}
        </div>
      </div>
    </Sekcja>
  )
}
