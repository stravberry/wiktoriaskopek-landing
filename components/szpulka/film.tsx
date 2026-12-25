"use client"

import { useCallback, useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore, type ReactNode, type Ref } from "react"

/**
 * Wspólny odtwarzacz Szpulki. Zasady (1-technika.md, 1-design.md pkt 7):
 * - film ładuje się 300 px przed widokiem, gra wyciszony przy ≥ 35% widoczności, staje poza ekranem i w ukrytej karcie,
 * - najwyżej DWA filmy grają naraz na całej stronie (wygrywają najbardziej widoczne),
 * - telefon dostaje osobny plik, wybrany przed pobraniem; proporcje są stałe od początku,
 * - „Ogranicz ruch”: okładka i przycisk „Odtwórz”; film z włączonym `przycisk` da się zawsze zatrzymać.
 */

const MAKS_NARAZ = 2
const PROG = 0.35
const TELEFON = "(max-width: 767px)"

type Wpis = { v: HTMLVideoElement; widac: number; chce: boolean; kolej: number }
const wpisy = new Set<Wpis>()
let licznik = 0

/** Jedno miejsce decyduje, co gra: chętne i widoczne filmy, od najbardziej widocznego, najwyżej dwa. */
function rozdziel() {
  const grajace = new Set(
    document.hidden ? [] : [...wpisy].filter((w) => w.chce && w.widac >= PROG && w.v.hasAttribute("src") && !w.v.ended).sort((a, b) => b.widac - a.widac || b.kolej - a.kolej).slice(0, MAKS_NARAZ),
  )
  for (const w of wpisy) if (!grajace.has(w) && !w.v.paused) w.v.pause()
  for (const w of grajace) if (w.v.paused) w.v.play().catch(() => {})
}
if (typeof document !== "undefined") document.addEventListener("visibilitychange", rozdziel)

const subskrybuj = (zapytanie: string) => (f: () => void) => {
  const m = window.matchMedia(zapytanie)
  m.addEventListener("change", f)
  return () => m.removeEventListener("change", f)
}
const subRuch = subskrybuj("(prefers-reduced-motion: reduce)")
/** Czy użytkownik ogranicza ruch. Na serwerze: false. */
export const useBezRuchu = () => useSyncExternalStore(subRuch, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => false)

export type FilmUchwyt = {
  graj: () => void
  zatrzymaj: () => void
  /** Cięcie do sekundy `s`, bez przenikania. */
  przewin: (s: number) => void
  czas: () => number
  dlugosc: () => number
}

export type FilmProps = {
  /** Adres bez końcówki: „/szpulka/pokaz/rolka” → rolka.mp4 i okładka rolka.webp (zapasowo rolka.jpg). */
  plik: string
  /** Osobny plik na telefon (do 767 px), też bez końcówki. */
  plikTel?: string
  /** Proporcje CSS, np. „9/16”. */
  proporcje: string
  proporcjeTel?: string
  /** Co widać na filmie, jedno zdanie dla czytnika ekranu. */
  opis: string
  /** false = film stoi (np. niewybrana zakładka). Domyślnie true. */
  aktywny?: boolean
  petla?: boolean
  /** Przycisk „Zatrzymaj / Odtwórz” na filmie. Wymagany przy pętli dłuższej niż 5 s, chyba że sekcja ma własny. */
  przycisk?: boolean
  /** Podpis pod filmem. Gdy jest, przycisk schodzi z obrazu do wiersza pod filmem, na prawo od podpisu. */
  podpis?: ReactNode
  /** Dźwięk: tylko po kliknięciu (np. „Czysty głos”), inaczej przeglądarka nie puści filmu. Domyślnie wyciszony. */
  dzwiek?: boolean
  /** Pierwszy ekran: okładka ładuje się od razu. */
  pierwszy?: boolean
  onCzas?: (s: number) => void
  onKoniec?: () => void
  onStan?: (gra: boolean) => void
  className?: string
  ref?: Ref<FilmUchwyt>
}

export function Film({ plik, plikTel, proporcje, proporcjeTel, opis, aktywny = true, petla = true, przycisk = true, podpis, dzwiek = false, pierwszy = false, onCzas, onKoniec, onStan, className = "", ref }: FilmProps) {
  const video = useRef<HTMLVideoElement>(null)
  const wpis = useRef<Wpis | null>(null)
  const bezRuchu = useBezRuchu()
  // Plik wybieramy raz, przed pobraniem: obrót telefonu nie pobiera drugiego filmu.
  const [ekran, setEkran] = useState<"telefon" | "komputer" | null>(null)
  const zrodlo = ekran ? `${plikTel && ekran === "telefon" ? plikTel : plik}.mp4` : undefined
  // null = decyduje system (gra sam, chyba że „Ogranicz ruch”), true/false = wybór użytkownika
  const [wybor, setWybor] = useState<boolean | null>(null)
  const [gra, setGra] = useState(false)
  // Zapamiętany adres zamiast true/false: po zmianie pliku stan sam wraca do początku.
  const [ruszyl, setRuszyl] = useState<string>()
  const [bladPliku, setBladPliku] = useState<string>()
  const blad = !!zrodlo && bladPliku === zrodlo
  const chce = aktywny && !blad && (wybor ?? !bezRuchu)

  useEffect(() => {
    const v = video.current
    if (!v) return
    const w: Wpis = { v, widac: 0, chce: false, kolej: licznik++ }
    wpis.current = w
    wpisy.add(w)
    const wybierz = () => setEkran((jest) => jest ?? (window.matchMedia(TELEFON).matches ? "telefon" : "komputer"))
    // Pierwszy ekran: film czeka, aż strona z okładką się załaduje i narysuje, żeby nie zabierał jej łącza.
    let klatka = 0
    const poOkladce = () => (klatka = requestAnimationFrame(() => (klatka = requestAnimationFrame(wybierz))))
    const laduj = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      if (!pierwszy) wybierz()
      else if (document.readyState === "complete") poOkladce()
      else window.addEventListener("load", poOkladce, { once: true })
    }, { rootMargin: "300px 0px" })
    const widok = new IntersectionObserver(
      ([e]) => {
        w.widac = e.intersectionRatio
        rozdziel()
      },
      { threshold: [0, PROG, 0.6, 0.85, 1] },
    )
    laduj.observe(v)
    widok.observe(v)
    return () => {
      window.removeEventListener("load", poOkladce)
      cancelAnimationFrame(klatka)
      laduj.disconnect()
      widok.disconnect()
      wpisy.delete(w)
      v.pause()
      rozdziel()
    }
  }, [pierwszy])

  useEffect(() => {
    if (!wpis.current) return
    wpis.current.chce = chce
    rozdziel()
  }, [chce, zrodlo])

  const graj = useCallback(() => {
    const v = video.current
    if (v?.ended) v.currentTime = 0
    setWybor(true)
    if (wpis.current) wpis.current.chce = true
    rozdziel()
  }, [])
  const zatrzymaj = useCallback(() => setWybor(false), [])
  useImperativeHandle(ref, () => ({
    graj,
    zatrzymaj,
    przewin: (s) => {
      if (video.current) video.current.currentTime = s
    },
    czas: () => video.current?.currentTime ?? 0,
    dlugosc: () => video.current?.duration || 0,
  }), [graj, zatrzymaj])

  const stan = (g: boolean) => {
    setGra(g)
    if (g) setRuszyl(zrodlo)
    onStan?.(g)
  }

  const zatrzymanie = przycisk && !blad && (
    <button type="button" className="sz-film-przycisk" onClick={gra ? zatrzymaj : graj} aria-label={`${gra ? "Zatrzymaj" : "Odtwórz"} film: ${opis}`}>
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        {gra ? <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" /> : <path d="M3.5 1.5v13L14 8z" />}
      </svg>
      <span>{gra ? "Zatrzymaj" : "Odtwórz"}</span>
    </button>
  )

  const kadr = (
    <div className={`sz-film ${className}`} data-gra={gra} style={{ "--sz-r": proporcje, "--sz-r-tel": proporcjeTel ?? proporcje } as React.CSSProperties}>
      <picture>
        {/* WebP waży ok. 2-3 razy mniej niż JPG; JPG zostaje dla starych przeglądarek. */}
        {plikTel && <source media={TELEFON} type="image/webp" srcSet={`${plikTel}.webp`} />}
        {plikTel && <source media={TELEFON} srcSet={`${plikTel}.jpg`} />}
        <source type="image/webp" srcSet={`${plik}.webp`} />
        {/* Zwykły <img>: okładka musi być tym samym kadrem co film, bez przeróbek. */}
        <img src={`${plik}.jpg`} alt="" loading={pierwszy ? "eager" : "lazy"} fetchPriority={pierwszy ? "high" : "auto"} decoding="async" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
      </picture>
      <video
        ref={video}
        src={zrodlo}
        muted={!dzwiek}
        loop={petla}
        playsInline
        disablePictureInPicture
        preload="none"
        aria-label={opis}
        data-ruszyl={!!zrodlo && ruszyl === zrodlo}
        onPlaying={() => stan(true)}
        onPause={() => stan(false)}
        onEnded={() => {
          stan(false)
          onKoniec?.()
        }}
        onTimeUpdate={onCzas && ((e) => onCzas(e.currentTarget.currentTime))}
        onError={() => setBladPliku(zrodlo)}
      />
      {!podpis && zatrzymanie}
    </div>
  )
  if (!podpis) return kadr
  return (
    <>
      {kadr}
      <div className="sz-film-wiersz">
        <p className="sz-drobny sz-podpis">{podpis}</p>
        {zatrzymanie}
      </div>
    </>
  )
}
