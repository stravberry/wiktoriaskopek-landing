import { Sekcja } from "../sekcja"
import { kontrola } from "./teksty"

/** Sekcja 5: rozmowa i ręczne poprawki (część B). */
export function Kontrola() {
  return <Sekcja id="kontrola" scena="ciemna" naglowek={kontrola.naglowek} />
}
