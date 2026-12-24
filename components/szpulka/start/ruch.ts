// Ruch osi jako czysta funkcja czasu filmu: ta sama sekunda filmu = zawsze ten sam obraz osi.
import dane from "@/public/szpulka/start/os.json"

export { dane }
export const PETLA = 14
/** Sekunda, na której film i oś stają po dwóch obejrzeniach: gotowa rolka z tytułem i napisem. */
export const KADR_KONCOWY = 0.6

const SUROWE = 1.5
const RUCH = 0.42
const utnij = (x: number) => Math.min(1, Math.max(0, x))
/** Zbliżone do cubic-bezier(.2,.8,.2,1). */
const lagodnie = (x: number) => 1 - Math.pow(1 - utnij(x), 4)

/** Ile sekund montażu jest pod białą kreską. */
export const podKreska = (t: number) => (t < SUROWE ? dane.kreska - SUROWE + t : t < 10.2 ? dane.kreska : dane.kreska + t - 10.2)

/** Jak bardzo rozsunięte jest miejsce po pomyłce: 1 = pomyłka jest w filmie, 0 = wycięta. */
const luka = (t: number, ciecie: number) => (t < SUROWE ? 0 : t < ciecie ? lagodnie((t - SUROWE) / RUCH) : 1 - lagodnie((t - ciecie) / RUCH))

/** Przesunięcie klocka filmu w sekundach. Klocek pod kreską stoi, reszta się od niego odsuwa i do niego dosuwa. */
export function przesuniecie(s: number, t: number) {
  let dx = 0
  for (const p of dane.pomylki) {
    if (p.przed <= dane.kreska && s < p.przed) dx -= p.d * luka(t, p.t)
    if (p.przed > dane.kreska && s >= p.przed) dx += p.d * luka(t, p.t)
  }
  return dx
}
export function pomylka(i: number, t: number) {
  const p = dane.pomylki[i]
  const x = p.przed <= dane.kreska ? p.przed - p.d + przesuniecie(p.przed, t) : p.przed + przesuniecie(p.przed - 0.01, t)
  return { x, widac: t >= SUROWE && t < p.t, ciety: t >= p.t - 0.28 && t < p.t }
}

export const NAPISY_OD = 5.9
export const NAPISY_CO = 0.1
/** Klocek: spada na miejsce w chwili `wejscie`, a po cięciu do surowego nagrania zjeżdża w dół. */
export function klocek(wejscie: number, t: number) {
  if (t < SUROWE) return { y: 0, alfa: 1 }
  if (t < wejscie) {
    const k = lagodnie((t - SUROWE) / RUCH)
    return { y: 28 * k, alfa: 1 - k }
  }
  const k = lagodnie((t - wejscie) / RUCH)
  return { y: -28 * (1 - k), alfa: utnij(k * 2) }
}

export function polecenie(t: number) {
  if (t < SUROWE || t >= 3.7) return dane.polecenie.length
  return Math.round(utnij((t - 2.1) / 1.6) * dane.polecenie.length)
}

export type Warstwa = "teksty" | "napisy" | "film" | "dzwiek"
export type NazwaKursora = "ciecia" | "napisy" | "tytul" | "zblizenia" | "dzwiek"
type Punkt = { t: number; p: number; w: Warstwa }
const srodek = (i: number) => pomylka(i, dane.pomylki[i].t - 0.1).x + dane.pomylki[i].d / 2
const ostatni = dane.napisy[dane.napisy.length - 1]
/** Trasy kursorów: sekunda filmu, miejsce na osi w sekundach montażu, warstwa. */
export const TRASY: Record<NazwaKursora, Punkt[]> = {
  ciecia: [{ t: 3.7, p: 21, w: "dzwiek" }, { t: 4.2, p: srodek(2), w: "film" }, { t: 4.5, p: srodek(2), w: "film" }, { t: 4.8, p: srodek(1), w: "film" }, { t: 5.05, p: srodek(1), w: "film" }, { t: 5.3, p: srodek(0), w: "film" }, { t: 5.6, p: srodek(0), w: "film" }, { t: 5.95, p: 5, w: "teksty" }],
  napisy: [{ t: 5.5, p: -1, w: "dzwiek" }, { t: 5.9, p: 0.8, w: "napisy" }, { t: 5.9 + NAPISY_CO * (dane.napisy.length - 1), p: ostatni.s + 0.6, w: "napisy" }, { t: 7.7, p: 27, w: "teksty" }],
  tytul: [{ t: 7.3, p: 20, w: "dzwiek" }, { t: 7.92, p: 13.2, w: "teksty" }, { t: 8.35, p: 13.2, w: "teksty" }, { t: 8.8, p: 18, w: "teksty" }],
  zblizenia: [{ t: 8.45, p: 8, w: "dzwiek" }, { t: 8.85, p: 11.2, w: "film" }, { t: 9.25, p: 16.2, w: "film" }, { t: 9.75, p: 22.4, w: "film" }, { t: 10.2, p: 26, w: "teksty" }],
  dzwiek: [{ t: 9.05, p: 6, w: "film" }, { t: 9.5, p: 9, w: "dzwiek" }, { t: 9.9, p: 18, w: "dzwiek" }, { t: 10.4, p: 23, w: "dzwiek" }],
}
export function kursor(n: NazwaKursora, t: number) {
  const trasa = TRASY[n]
  const a = trasa[0]
  const z = trasa[trasa.length - 1]
  if (t <= a.t || t >= z.t) return null
  const i = trasa.findIndex((q) => q.t > t)
  const [od, do_] = [trasa[i - 1], trasa[i]]
  const u = (t - od.t) / (do_.t - od.t)
  const k = u * u * (3 - 2 * u)
  return { p: od.p + (do_.p - od.p) * k, od: od.w, do_: do_.w, k, alfa: Math.min(utnij((t - a.t) / 0.15), utnij((z.t - t) / 0.2)) }
}
export const zblizenieOd = (i: number) => 8.85 + i * 0.1
