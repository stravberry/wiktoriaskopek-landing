import { Sekcja } from "../sekcja"
import { KOTWICE } from "../ustawienia"
import { zastosowania } from "./teksty"

/** Sekcja 2: zastosowania (część B). */
export function Zastosowania() {
  return <Sekcja id={KOTWICE.zastosowania} scena="jasna" naglowek={zastosowania.naglowek} />
}
