// Teksty części A (pierwszy ekran). Hasło, zdanie i przycisk są w ../ustawienia.ts.
import { MATERIAL_PRZYKLADOWY, tw } from "../ustawienia"

export const start = {
  filmOpis: tw("Surowe nagranie zmienia się w gotową rolkę: na osi czasu z aplikacji AI wycina pomyłki, dodaje napisy, tytuły i dźwięki."),
  dopisekBezZapisow: tw("Na start wersja na Maca."),
  // Oś i kursory to nagranie z aplikacji. Postać jest narysowana, a polecenie dopisane w montażu, stąd „Materiał przykładowy”.
  podpis: tw(`${MATERIAL_PRZYKLADOWY}. Tak wygląda pokaz zmian w aplikacji, tu przyspieszony.`),
} as const
