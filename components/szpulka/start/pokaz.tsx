"use client"

import { useRef } from "react"
import { Film, type FilmUchwyt } from "../film"
import { zdarzenie } from "../zdarzenie"
import { start } from "./teksty"

const KATALOG = "/szpulka/start"

/** Pętla z pierwszego ekranu: gra dwa razy i staje na gotowym filmie. „Odtwórz” puszcza ją znowu dwa razy. */
export function Pokaz() {
  const film = useRef<FilmUchwyt>(null)
  const gra = useRef(false)
  const obejrzane = useRef(0)

  return (
    <div
      className="sz-start-ramka"
      onClick={(e) => {
        if (!gra.current && (e.target as HTMLElement).closest(".sz-film-przycisk")) zdarzenie("szp_demo", "start")
      }}
    >
      <Film
        ref={film}
        plik={`${KATALOG}/pokaz`}
        plikTel={`${KATALOG}/pokaz-tel`}
        proporcje="16/10"
        proporcjeTel="4/5"
        opis={start.filmOpis}
        petla={false}
        pierwszy
        onStan={(g) => (gra.current = g)}
        onKoniec={() => {
          obejrzane.current++
          if (obejrzane.current % 2) film.current?.graj()
        }}
        className="sz-start-film"
      />
    </div>
  )
}
