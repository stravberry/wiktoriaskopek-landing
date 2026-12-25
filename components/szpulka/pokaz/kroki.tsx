"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { Film } from "../film"
import { NaglowekSekcji, Sekcja } from "../sekcja"
import { KOTWICE } from "../ustawienia"
import { useMedia } from "./media"
import { kroki as t, podpisFilmu } from "./teksty"
import "./pokaz.css"

// To samo zapytanie co w pokaz.css: tylko wtedy okno jest przyklejone obok kroków.
const PRZYKLEJONE = "(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)"

/** Sekcja 3: jak działa (część B). */
export function Kroki() {
  const [krok, setKrok] = useState(0)
  const przyklejone = useMedia(PRZYKLEJONE)
  const progi = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    if (!przyklejone) return
    const o = new IntersectionObserver(
      (wpisy) => wpisy.forEach((w) => w.isIntersecting && setKrok(Number((w.target as HTMLElement).dataset.krok))),
      { rootMargin: "-50% 0px -50% 0px" },
    )
    progi.current.forEach((p) => p && o.observe(p))
    return () => o.disconnect()
  }, [przyklejone])

  return (
    <Sekcja id={KOTWICE.kroki} scena="ciemna" naglowek={t.naglowek} wlasny>
      <div className="sz-kroki">
        <div className="sz-progi" aria-hidden="true">
          {t.lista.map((k, i) => <div key={k.plik} data-krok={i} ref={(el) => void (progi.current[i] = el)} />)}
        </div>
        <div className="sz-kroki-blok">
          <NaglowekSekcji id={KOTWICE.kroki}>{t.naglowek}</NaglowekSekcji>
          <ol>
            {t.lista.map((k, i) => (
              <li key={k.plik} data-aktywny={krok === i}>
                <div className="sz-okno" style={"kadrTel" in k ? ({ "--sz-kadr": k.kadrTel } as CSSProperties) : undefined}>
                  <Film plik={k.plik} proporcje="16/10" proporcjeTel={"szerokoTel" in k ? "16/10" : "4/5"} opis={k.opis} aktywny={!przyklejone || krok === i} />
                  <p className="sz-drobny sz-podpis">{podpisFilmu(k)}</p>
                </div>
                <button
                  type="button"
                  className="sz-krok sz-h3"
                  aria-current={krok === i ? "step" : undefined}
                  style={{ gridRow: i + 1 }}
                  onClick={() => {
                    setKrok(i)
                    if (przyklejone) progi.current[i]?.scrollIntoView({ block: "center" })
                  }}
                >
                  <span>{i + 1}</span>
                  {k.tytul}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Sekcja>
  )
}
