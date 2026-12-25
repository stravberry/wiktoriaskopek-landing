"use client"

import { useEffect, useRef, useState } from "react"
import { Film, type FilmUchwyt } from "../film"
import { Sekcja } from "../sekcja"
import { KOTWICE, MATERIAL_PRZYKLADOWY, ZASTOSOWANIA, type Zastosowanie } from "../ustawienia"
import { ustawWybor } from "../wybor"
import { zdarzenie } from "../zdarzenie"
import { useMedia } from "./media"
import { PODPIS_EKSPORTU, zastosowania as t } from "./teksty"
import "./pokaz.css"

/** Sekcja 2: zastosowania (część B). Gra jeden film naraz. */
export function Zastosowania() {
  const [wybrany, setWybrany] = useState<Zastosowanie>("rolka")
  const [gra, setGra] = useState<Zastosowanie>("rolka")
  const [wersja, setWersja] = useState<"surowe" | "gotowe">("gotowe")
  const telefon = useMedia("(max-width: 1023px)")
  const filmy = useRef<Partial<Record<Zastosowanie, FilmUchwyt | null>>>({})
  const karty = useRef<Partial<Record<Zastosowanie, HTMLElement | null>>>({})
  const chwila = useRef(0)

  // Na telefonie filmy stoją jeden pod drugim: gra ten na środku ekranu.
  useEffect(() => {
    if (!telefon) return
    const o = new IntersectionObserver(
      (wpisy) => wpisy.forEach((w) => w.isIntersecting && setGra((w.target as HTMLElement).dataset.id as Zastosowanie)),
      { rootMargin: "-45% 0px -45% 0px" },
    )
    Object.values(karty.current).forEach((k) => k && o.observe(k))
    return () => o.disconnect()
  }, [telefon])

  // Surowe / Gotowe tnie w tej samej chwili filmu.
  useEffect(() => {
    filmy.current[gra]?.przewin(chwila.current)
    chwila.current = 0
  }, [wersja]) // eslint-disable-line react-hooks/exhaustive-deps

  const wybierz = (id: Zastosowanie) => {
    setWybrany(id)
    setGra(id)
    ustawWybor(id)
    zdarzenie("szp_tab", id)
  }

  return (
    <Sekcja id={KOTWICE.zastosowania} scena="jasna" naglowek={t.naglowek}>
      <div className="sz-przelaczniki">
        <fieldset className="sz-wybor">
          <legend className="sr-only">{t.wybor}</legend>
          {ZASTOSOWANIA.map((z) => (
            <label key={z.id}>
              <input
                type="radio"
                name="sz-zastosowanie"
                checked={wybrany === z.id}
                onChange={() => {
                  wybierz(z.id)
                  if (telefon) karty.current[z.id]?.scrollIntoView({ block: "center" })
                }}
              />
              <span>{z.nazwa}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className="sz-wybor">
          <legend className="sr-only">{t.wersja}</legend>
          {t.wersje.map((w) => (
            <label key={w.id}>
              <input
                type="radio"
                name="sz-wersja"
                checked={wersja === w.id}
                onChange={() => {
                  chwila.current = filmy.current[gra]?.czas() ?? 0
                  setWersja(w.id)
                }}
              />
              <span>{w.nazwa}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="sz-trzy">
        {t.filmy.map((f) => {
          const podpis = "eksport" in f && wersja === "gotowe" ? PODPIS_EKSPORTU : MATERIAL_PRZYKLADOWY
          // Szeroki film ma napisy przy dolnej krawędzi, więc jego przycisk stoi pod obrazem.
          const podObrazem = f.id === "youtube"
          return (
            <figure
              key={f.id}
              data-id={f.id}
              data-wybrany={wybrany === f.id}
              ref={(el) => void (karty.current[f.id] = el)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setGra(f.id)}
              onClick={() => wybrany !== f.id && wybierz(f.id)}
            >
              <div className="sz-kadr">
                <Film
                  ref={(u) => void (filmy.current[f.id] = u)}
                  plik={`${f.plik}-${wersja}`}
                  proporcje={f.proporcje}
                  opis={`${ZASTOSOWANIA.find((z) => z.id === f.id)!.nazwa}, ${wersja === "surowe" ? "surowe nagranie" : "gotowy film"}`}
                  aktywny={gra === f.id}
                  przycisk={gra === f.id}
                  podpis={podObrazem && podpis}
                />
                {!podObrazem && <p className="sz-drobny sz-podpis">{podpis}</p>}
              </div>
              <figcaption>
                <h3 className="sz-h3">{f.haslo}</h3>
                <p>{f.opis}</p>
                <p className="sz-dymek">{f.polecenie}</p>
                {"drobne" in f && <p className="sz-drobny">{f.drobne}</p>}
              </figcaption>
            </figure>
          )
        })}
      </div>
    </Sekcja>
  )
}
