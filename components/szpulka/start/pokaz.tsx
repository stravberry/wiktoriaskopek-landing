"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { Film, type FilmUchwyt } from "../film"
import { zdarzenie } from "../zdarzenie"
import { KADR_KONCOWY, NAPISY_CO, NAPISY_OD, dane, klocek, kursor, podKreska, polecenie, pomylka, przesuniecie, zblizenieOd, type NazwaKursora } from "./ruch"
import { start } from "./teksty"

const KATALOG = "/szpulka/start"
const KURSORY = Object.keys(start.kursory) as NazwaKursora[]
const miejsce = (s: number, d: number, k?: number) => ({ "--s": s, "--d": d, ...(k ? { "--k": `url(${KATALOG}/klatka-${k}.jpg)` } : {}) }) as CSSProperties

/** Film i oś pod nim. Oś nie ma własnego zegara: co klatkę czyta sekundę filmu, więc nie może się z nim rozjechać. */
export function Pokaz({ children }: { children: ReactNode }) {
  const film = useRef<FilmUchwyt>(null)
  const os = useRef<HTMLDivElement>(null)
  const tekst = useRef<HTMLSpanElement>(null)
  const przebieg = useRef(1)
  const [gra, setGra] = useState(false)
  const [koniec, setKoniec] = useState(false)

  const rysuj = useCallback((t: number) => {
    const o = os.current
    if (!o) return
    o.style.setProperty("--p", podKreska(t).toFixed(3))
    const rusz = (sel: string, f: (e: HTMLElement, i: number) => void) => o.querySelectorAll<HTMLElement>(sel).forEach(f)
    rusz("[data-film]", (e, i) => (e.style.transform = `translateX(calc(${przesuniecie(dane.film[i].s, t).toFixed(3)} * var(--sek)))`))
    rusz("[data-pomylka]", (e, i) => {
      const p = pomylka(i, t)
      e.style.setProperty("--s", p.x.toFixed(3))
      e.style.visibility = p.widac ? "visible" : "hidden"
      e.dataset.ciety = String(p.ciety)
    })
    const poloz = (e: HTMLElement, wejscie: number) => {
      const k = klocek(wejscie, t)
      e.style.transform = `translateY(${k.y.toFixed(1)}px)`
      e.style.opacity = k.alfa.toFixed(2)
    }
    rusz("[data-tekst]", (e, i) => poloz(e, dane.teksty[i].t))
    rusz("[data-napis]", (e, i) => poloz(e, NAPISY_OD + i * NAPISY_CO))
    rusz("[data-dzwiek]", (e, i) => poloz(e, dane.dzwiek[i].t))
    rusz("[data-zblizenie]", (e, i) => (e.style.opacity = klocek(zblizenieOd(i), t).alfa.toFixed(2)))
    rusz("[data-kursor]", (e, i) => {
      const k = kursor(KURSORY[i], t)
      e.style.opacity = k ? k.alfa.toFixed(2) : "0"
      if (k) e.style.transform = `translate(calc(${k.p.toFixed(3)} * var(--sek)), calc(var(--y-${k.od}) * ${(1 - k.k).toFixed(3)} + var(--y-${k.do_}) * ${k.k.toFixed(3)}))`
    })
    const n = polecenie(t)
    if (tekst.current) {
      tekst.current.textContent = dane.polecenie.slice(0, n)
      tekst.current.dataset.pisze = String(n < dane.polecenie.length)
    }
  }, [])

  useEffect(() => {
    if (!gra) return
    let id = 0
    const klatka = () => {
      rysuj(film.current?.czas() ?? 0)
      id = requestAnimationFrame(klatka)
    }
    id = requestAnimationFrame(klatka)
    return () => cancelAnimationFrame(id)
  }, [gra, rysuj])

  const naKoniec = () => {
    const f = film.current
    if (!f) return
    if (przebieg.current < 2) {
      przebieg.current++
      f.graj()
      return
    }
    f.zatrzymaj()
    f.przewin(KADR_KONCOWY)
    rysuj(KADR_KONCOWY)
    setKoniec(true)
  }
  const przelacz = () => {
    const f = film.current
    if (!f) return
    if (gra) return f.zatrzymaj()
    zdarzenie("szp_demo", "start")
    if (koniec) {
      przebieg.current = 1
      f.przewin(0)
      setKoniec(false)
    }
    f.graj()
  }
  const napis = gra ? start.zatrzymaj : koniec ? start.jeszczeRaz : start.odtworz

  return (
    <>
      <div className="sz-siatka sz-start-gora">
        <div className="sz-start-tekst">{children}</div>
        <Film ref={film} plik={`${KATALOG}/pokaz`} plikTel={`${KATALOG}/pokaz-tel`} proporcje="9/16" opis={start.filmOpis} petla={false} przycisk={false} pierwszy onStan={setGra} onKoniec={naKoniec} className="sz-start-film" />
      </div>
      <div ref={os} className="sz-os sz-ciemna" style={{ "--p": podKreska(KADR_KONCOWY) } as CSSProperties}>
        <div className="sz-siatka sz-os-gora">
          <p className="sz-polecenie">
            <span className="sr-only">{dane.polecenie}</span>
            <span ref={tekst} aria-hidden="true">{dane.polecenie}</span>
          </p>
          <button type="button" className="sz-os-przycisk" onClick={przelacz} aria-label={napis}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              {gra ? <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" /> : <path d="M3.5 1.5v13L14 8z" />}
            </svg>
            <span>{napis}</span>
          </button>
        </div>
        <div className="sz-warstwy" role="img" aria-label={start.osOpis}>
          <div className="sz-tasma">
            <div className="sz-w sz-w-teksty">
              {dane.teksty.map((k) => <b key={k.s} data-tekst className="sz-klip" style={miejsce(k.s, k.d)}>{k.n}</b>)}
            </div>
            <div className="sz-w sz-w-napisy">
              {dane.napisy.map((k) => <b key={k.s} data-napis className="sz-klip" style={miejsce(k.s, k.d)}>{k.n}</b>)}
            </div>
            <div className="sz-w sz-w-film">
              {dane.film.map((k) => <b key={k.s} data-film className="sz-klip sz-ujecie" style={miejsce(k.s, k.d, k.k)}><i>{k.k === 4 ? "notatki.mov" : "rozmowa.mov"}</i></b>)}
              {dane.pomylki.map((k) => <b key={k.przed} data-pomylka className="sz-klip sz-ujecie" style={{ ...miejsce(k.przed, k.d, k.k), visibility: "hidden" }}><i>rozmowa.mov</i></b>)}
              {dane.zblizenia.map((s) => <b key={s} data-zblizenie className="sz-zblizenie" style={miejsce(s, 0)} />)}
            </div>
            <div className="sz-w sz-w-dzwiek">
              {dane.dzwiek.map((k) => <b key={k.s} data-dzwiek className="sz-klip" style={miejsce(k.s, k.d)}>{k.n}</b>)}
            </div>
            {KURSORY.map((n) => (
              <span key={n} data-kursor className={`sz-kursor sz-kursor-${n}`} style={{ opacity: 0 }}>
                <svg viewBox="0 0 22 24" width="22" height="24"><path d="M2 2l17 8.2-7.6 2.2L8 20z" /></svg>
                <em>{start.kursory[n]}</em>
              </span>
            ))}
          </div>
          <div className="sz-warstwy-nazwy">
            {Object.entries(start.warstwy).map(([id, n]) => <span key={id} className={`sz-n-${id}`}>{n}</span>)}
          </div>
        </div>
        <div className="sz-kreska" aria-hidden="true" />
      </div>
    </>
  )
}
