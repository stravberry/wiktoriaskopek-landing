// Teksty części B (sekcje 2–5).
import { MATERIAL_PRZYKLADOWY, tw } from "../ustawienia"

/**
 * Podpis pod filmem. `prawdziwe: true` dostaje tylko pozycja, której plik jest nagraniem z aplikacji.
 * Osoba na nagraniach jest narysowana, więc „materiał przykładowy” zostaje także przy prawdziwych.
 */
export const podpisFilmu = (f: object) => ("prawdziwe" in f ? tw(`Nagranie z aplikacji na materiale przykładowym${"dopisek" in f ? f.dopisek : ""}`) : MATERIAL_PRZYKLADOWY)
/** Gotowa rolka to plik wyeksportowany z aplikacji. */
export const PODPIS_EKSPORTU = tw("Zmontowane w Szpulce z materiału przykładowego")

const P = "/szpulka/pokaz/"

export const zastosowania = {
  naglowek: tw("Jedna aplikacja. Trzy zupełnie inne filmy."),
  wybor: "Co chcesz montować?",
  wersja: "Wersja filmu",
  wersje: [{ id: "surowe", nazwa: "Surowe" }, { id: "gotowe", nazwa: "Gotowe" }],
  // polecenie rolki to dokładnie to, co wpisano w aplikacji przed montażem tego pliku; pozostałe dwa czekają na nagrania
  filmy: [
    { id: "rolka", plik: `${P}rolka`, eksport: true, proporcje: "9/16", haslo: tw("Nagrane dziś. Niech nie czeka na montaż."), opis: tw("Czytasz z promptera scena po scenie, a Szpulka składa rolkę z napisami."), polecenie: tw("Wytnij pomyłki. Dodaj napisy i tytuł.") },
    { id: "wakacje", plik: `${P}wakacje`, proporcje: "4/5", haslo: tw("Wakacje zasługują na film, nie na folder."), opis: tw("Wrzuć nagrania z wyjazdu. AI wybierze chwile i ułoży z nich pamiątkę."), polecenie: tw("Zrób film z wyjazdu w kolejności zdarzeń. Pomiń nieostre i powtórzone. Zakończ spokojnym ujęciem.") },
    { id: "youtube", plik: `${P}youtube`, proporcje: "16/9", haslo: tw("Prowadź kanał. Montażysty nie musisz szukać."), opis: tw("Zaczynasz od pierwszej wersji odcinka i poprawiasz tylko to, co chcesz."), drobne: tw("Rozdziały skopiujesz prosto do opisu. Miniaturę, tytuł i publikację robisz po swojemu."), polecenie: tw("Zmontuj odcinek poziomy. Usuń powtórzenia i dygresje. Oddziel tematy krótkimi tytułami.") },
  ],
} as const

export const kroki = {
  naglowek: tw("Trzy kroki i masz pierwszą wersję"),
  lista: [
    { plik: `${P}krok-1`, tytul: tw("Wrzuć nagrania"), opis: "Dodawanie nagrań do aplikacji", prawdziwe: true, kadrTel: "0%" },
    { plik: `${P}krok-2`, tytul: tw("Napisz, co ma powstać"), opis: "Wpisywanie polecenia dla AI", prawdziwe: true, dopisek: ", przyspieszone", szerokoTel: true },
    { plik: `${P}krok-3`, tytul: tw("Popraw, co chcesz"), opis: tw("Przeciąganie klipu na osi czasu"), prawdziwe: true, kadrTel: "78%" },
  ],
} as const

export const ujecia = {
  naglowek: tw("Znajdzie ujęcie, w którym wyszło najlepiej"),
  dopisek: tw("Kadry ogląda AI, które podłączasz, i tylko za Twoją zgodą."),
  kadry: [1, 2, 3, 4, 5, 6, 7].map((n) => `${P}ujecie-${n}.webp`),
  /** Który kadr wybrała aplikacja (od zera): ustawić po nagraniu N5. Drugi, żeby był widoczny na telefonie. */
  wybrany: 1,
  plik: `${P}ujecia`,
  opisFilmu: tw("Panel „Co widzę w nagraniach”: wybrane ujęcia z powodem i oceną"),
} as const

export const kontrola = {
  naglowek: tw("Powiedz, co zmienić. Albo przesuń to ręką"),
  wybor: "Przykładowe zmiany",
  /** Na start prawdziwe nagranie, nie materiał zastępczy. */
  start: 3,
  zmiany: [
    { plik: `${P}zmiana-1`, nazwa: tw("Skróć wstęp") },
    { plik: `${P}zmiana-2`, nazwa: "Szybsze tempo" },
    { plik: `${P}zmiana-3`, nazwa: "Mniej tekstu" },
    { plik: `${P}zmiana-4`, nazwa: tw("Przesuń ręcznie"), prawdziwe: true, kadrTel: "78%" },
  ],
} as const
