import { Sekcja } from "../sekcja"
import { ujecia } from "./teksty"

/** Sekcja 4: wybór ujęć (część B). */
export function Ujecia() {
  return <Sekcja id="ujecia" scena="jasna" naglowek={ujecia.naglowek} />
}
