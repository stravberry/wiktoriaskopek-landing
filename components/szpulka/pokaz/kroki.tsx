import { Sekcja } from "../sekcja"
import { KOTWICE } from "../ustawienia"
import { kroki } from "./teksty"

/** Sekcja 3: jak działa (część B). */
export function Kroki() {
  return <Sekcja id={KOTWICE.kroki} scena="ciemna" naglowek={kroki.naglowek} />
}
