// Szpulka: nazwa, hasło i przycisk w JEDNYM miejscu. Zmiana nazwy aplikacji = zmiana tylko tutaj.
// Bez importów aliasów, żeby `node --test` mógł to czytać bezpośrednio.

/** Twarda spacja po jednoliterowych słowach: „w filmie” nie zostawia „w” na końcu wiersza. */
export const tw = (s: string) => s.replace(/(?<=^|[\s(„])([aiouwzAIOUWZ]) /g, "$1\u00a0")

/** Nazwa z odmianą: „Szpulka układa”, „styl Szpulki”, „otwórz Szpulkę”, „ze Szpulką”, „w Szpulce”. */
export const NAZWA = { m: "Szpulka", d: "Szpulki", b: "Szpulkę", n: "Szpulką", ms: "Szpulce" } as const

export const SCIEZKA = "/szpulka"

export const HASLO = tw("Wrzuć nagrania. Zobacz, jak AI montuje film.")
export const ZDANIE = tw(`Opisz, co ma powstać, a ${NAZWA.m} ułoży pierwszą wersję. Każde cięcie poprawisz ręcznie albo w rozmowie.`)

export const PRZYCISK = { zapis: tw("Zapisz się na testy"), pokaz: "Zobacz, jak montuje" } as const
export const DOPISEK = tw("Na start wersja na Maca. Napiszemy, gdy ruszą testy.")

/** Podpis pod materiałem, który nie jest prawdziwym nagraniem z aplikacji. */
export const MATERIAL_PRZYKLADOWY = "Materiał przykładowy"

/** Kotwice sekcji: menu, przyciski i testy biorą je stąd. */
export const KOTWICE = { zastosowania: "co-zrobisz", kroki: "jak-dziala", pytania: "pytania", zapis: "zapis" } as const

/** Do czego Szpulka ma się przydać: wybór z sekcji 2 trafia do formularza w sekcji 9. */
export const ZASTOSOWANIA = [
  { id: "rolka", nazwa: "Rolki" },
  { id: "wakacje", nazwa: "Wakacje" },
  { id: "youtube", nazwa: "YouTube" },
] as const
export type Zastosowanie = (typeof ZASTOSOWANIA)[number]["id"]

/**
 * Wyłącznik zapisów, domyślnie wyłączony. TYLKO w komponentach serwerowych i trasach API:
 * w przeglądarce tej zmiennej nie ma, więc stan przekazujemy właściwością `zapisy`.
 */
export const zapisyWlaczone = () => process.env.SZPULKA_ZAPISY_ENABLED === "true"
