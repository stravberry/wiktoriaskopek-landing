import { Sekcja } from "../sekcja"
import { reszta } from "./teksty"

/** Sekcja 7: co jeszcze potrafi (część D). */
export function Reszta() {
  return <Sekcja id="reszta" scena="szara" naglowek={reszta.naglowek} />
}
