"use client"

import { useState, useRef, type KeyboardEvent, type TouchEvent } from "react"
import { Sekcja } from "../sekcja"
import { Film } from "../film"
import "./style.css"
import { zdarzenie } from "../zdarzenie"
import { style } from "./teksty"

const N = style.etykiety.length
const PLIK = (i: number) => `/szpulka/style/styl-${String(i + 1).padStart(2, "0")}`

/** Sekcja 6: galeria stylów. Gra tylko wybrany film; sąsiednie stoją jako okładki. Zmiana stylu to cięcie (klucz = nowy film). */
export function Style() {
  const [wybrany, setWybrany] = useState(0)
  const dotyk = useRef<number | null>(null)

  const wybierz = (i: number) => {
    const n = (i + N) % N
    setWybrany(n)
    zdarzenie("szp_demo", "styl")
  }
  const obok = (d: number) => (d < 0 ? [3, 2, 1] : [1, 2, 3]).map((k) => (wybrany + d * k + 3 * N) % N)

  const onTouchStart = (e: TouchEvent) => (dotyk.current = e.touches[0].clientX)
  const onTouchEnd = (e: TouchEvent) => {
    if (dotyk.current === null) return
    const dx = e.changedTouches[0].clientX - dotyk.current
    dotyk.current = null
    if (Math.abs(dx) > 40) wybierz(wybrany + (dx < 0 ? 1 : -1))
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") wybierz(wybrany + 1)
    if (e.key === "ArrowLeft") wybierz(wybrany - 1)
  }

  return (
    <Sekcja id="style" scena="jasna" naglowek={style.naglowek} pelna>
      <div className="sz-siatka">
        <p className="sz-d-dopisek">{style.dopisek}</p>
        <p className="sz-d-zdanie">{style.zdanie}</p>
        <p className="sz-d-podpowiedz">
          <span className="sz-d-telefon">{style.podpowiedz.telefon}</span>
          <span className="sz-d-komputer">{style.podpowiedz.komputer}</span>
        </p>
      </div>

      <div className="sz-d-karuzela" role="group" aria-roledescription="karuzela" aria-label="Style napisów" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onKeyDown={onKey}>
        <div className="sz-d-obok sz-d-lewo" aria-hidden="true">
          {obok(-1).map((i) => <img key={i} src={`${PLIK(i)}.jpg`} alt="" loading="lazy" className="sz-d-okladka" onClick={() => wybierz(i)} />)}
        </div>
        <div className="sz-d-srodek" key={wybrany}>
          <Film
            plik={PLIK(wybrany)}
            proporcje="9/16"
            opis={`Styl: ${style.etykiety[wybrany]}`}
            petla
            przycisk
            pierwszy={wybrany === 0}
            className="sz-d-film"
          />
        </div>
        <div className="sz-d-obok sz-d-prawo" aria-hidden="true">
          {obok(1).map((i) => <img key={i} src={`${PLIK(i)}.jpg`} alt="" loading="lazy" className="sz-d-okladka" onClick={() => wybierz(i)} />)}
        </div>
        <button type="button" className="sz-d-strzalka sz-d-lewa" onClick={() => wybierz(wybrany - 1)} aria-label={style.przycisk.poprzedni}>‹</button>
        <button type="button" className="sz-d-strzalka sz-d-prawa" onClick={() => wybierz(wybrany + 1)} aria-label={style.przycisk.nastepny}>›</button>
      </div>

      <div className="sz-siatka">
        <div className="sz-d-przyciski">
          <button type="button" className="sz-przycisk sz-d-mobilny" onClick={() => wybierz(wybrany - 1)}>{style.przycisk.poprzedni}</button>
          <button type="button" className="sz-przycisk sz-d-mobilny" onClick={() => wybierz(wybrany + 1)}>{style.przycisk.nastepny}</button>
        </div>

        <ul className="sz-d-etykiety" aria-label="Wybór stylu">
          {style.etykiety.map((nazwa, i) => (
            <li key={nazwa}>
              <button type="button" aria-pressed={i === wybrany} className="sz-d-etykieta" onClick={() => wybierz(i)}>{nazwa}</button>
            </li>
          ))}
        </ul>
        <p className="sz-d-podpis">{style.podpisMaterialu}</p>
        <p className="sz-d-live" aria-live="polite">Wybrany styl: {style.etykiety[wybrany]}</p>
      </div>
    </Sekcja>
  )
}
