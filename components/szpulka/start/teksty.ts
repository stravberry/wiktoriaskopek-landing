// Teksty części A (pierwszy ekran). Hasło, zdanie i przycisk są w ../ustawienia.ts.
import { MATERIAL_PRZYKLADOWY, tw } from "../ustawienia"

export const start = {
  filmOpis: tw("Pionowa rolka z napisami i tytułem „Same ogólniki”, przed montażem i po nim."),
  osOpis: tw("Oś montażu z warstwami Teksty, Napisy, Film i Dźwięk. AI usuwa trzy pomyłki, dodaje napisy i tytuły, a potem zbliżenia i dźwięk."),
  warstwy: { teksty: "Teksty", napisy: "Napisy", film: "Film", dzwiek: "Dźwięk" },
  kursory: { ciecia: "Cięcia", napisy: "Napisy", tytul: "Tytuł", zblizenia: "Zbliżenia", dzwiek: "Dźwięk" },
  zatrzymaj: "Zatrzymaj",
  odtworz: "Odtwórz",
  jeszczeRaz: "Odtwórz jeszcze raz",
  dopisekBezZapisow: tw("Na start wersja na Maca."),
  // „Pokaz zmian, które wprowadziło AI” wolno napisać dopiero przy prawdziwym nagraniu (os.json: przyklad = false).
  podpis: tw("Pokaz zmian, które wprowadziło AI · przyspieszone"),
  podpisPrzyklad: tw(`${MATERIAL_PRZYKLADOWY}. Tak wygląda pokaz zmian w aplikacji, tu przyspieszony.`),
} as const
