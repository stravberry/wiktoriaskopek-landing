"use client"

import { useState, type CSSProperties } from "react"
import { Film } from "../film"
import { Sekcja } from "../sekcja"
import { zdarzenie } from "../zdarzenie"
import { kontrola as t, podpisFilmu } from "./teksty"
import "./pokaz.css"

/** Sekcja 5: rozmowa i ręczne poprawki (część B). Wybór zmiany to cięcie na nagrany przykład. */
export function Kontrola() {
  const [n, setN] = useState<number>(t.start)
  const z = t.zmiany[n]
  return (
    <Sekcja id="kontrola" scena="ciemna" naglowek={t.naglowek}>
      <div className="sz-kontrola">
        <div className="sz-okno" style={"kadrTel" in z ? ({ "--sz-kadr": z.kadrTel } as CSSProperties) : undefined}>
          <Film plik={z.plik} proporcje="16/10" proporcjeTel="4/5" opis={`Przykład zmiany: ${z.nazwa}`} />
        </div>
        <fieldset className="sz-zmiany">
          <legend className="sr-only">{t.wybor}</legend>
          {t.zmiany.map((zm, i) => (
            <label key={zm.plik}>
              <input
                type="radio"
                name="sz-zmiana"
                checked={n === i}
                onChange={() => {
                  setN(i)
                  zdarzenie("szp_demo", zm.plik.split("/").pop())
                }}
              />
              <span>{zm.nazwa}</span>
            </label>
          ))}
          <p className="sz-drobny">{podpisFilmu(z)}</p>
        </fieldset>
      </div>
    </Sekcja>
  )
}
