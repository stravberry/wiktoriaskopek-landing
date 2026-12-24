import { Przycisk } from "../przycisk"
import { Sekcja } from "../sekcja"
import { KOTWICE } from "../ustawienia"
import { zapis } from "./teksty"

/** Sekcja 9: zapis na testy (część C). `zapisy` = false: bez pola e-mail, przycisk prowadzi do sekcji 3. */
export function Zapis({ zapisy }: { zapisy: boolean }) {
  return (
    <Sekcja id={KOTWICE.zapis} scena="ciemna" naglowek={zapis.naglowek}>
      {!zapisy && <Przycisk zapisy={false} miejsce="koniec" className="mt-8" />}
    </Sekcja>
  )
}
