import { Sekcja } from "../sekcja"
import { KOTWICE } from "../ustawienia"
import { pytania } from "./teksty"

/** Sekcja 8: kto to robi i pytania (część C). */
export function Pytania() {
  return <Sekcja id={KOTWICE.pytania} scena="jasna" naglowek={pytania.naglowek} />
}
