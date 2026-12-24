// Teksty części B (sekcje 2–5).
import { tw } from "../ustawienia"

/** true, dopóki w public/szpulka/pokaz leżą pliki zastępcze. Po wgraniu nagrań: false. */
export const PRZYKLADOWE = true

const P = "/szpulka/pokaz/"

export const zastosowania = {
  naglowek: tw("Jedna aplikacja. Trzy zupełnie inne filmy."),
  wybor: "Co chcesz montować?",
  wersja: "Wersja filmu",
  wersje: [{ id: "surowe", nazwa: "Surowe" }, { id: "gotowe", nazwa: "Gotowe" }],
  // polecenie musi być dokładnie tym, co wpisano przy nagraniu: sprawdzić po nagraniach
  filmy: [
    { id: "rolka", plik: `${P}rolka`, proporcje: "9/16", haslo: tw("Nagrane dziś. Niech nie czeka na montaż."), opis: tw("Czytasz z promptera scena po scenie, a Szpulka składa rolkę z napisami."), polecenie: tw("Zrób pionową rolkę z tego nagrania. Wytnij pauzy i pomyłki. Dodaj czytelne napisy.") },
    { id: "wakacje", plik: `${P}wakacje`, proporcje: "4/5", haslo: tw("Wakacje zasługują na film, nie na folder."), opis: tw("Wrzuć nagrania z wyjazdu. AI wybierze chwile i ułoży z nich pamiątkę."), polecenie: tw("Zrób film z wyjazdu w kolejności zdarzeń. Pomiń nieostre i powtórzone. Zakończ spokojnym ujęciem.") },
    { id: "youtube", plik: `${P}youtube`, proporcje: "16/9", haslo: tw("Prowadź kanał. Montażysty nie musisz szukać."), opis: tw("Zaczynasz od pierwszej wersji odcinka i poprawiasz tylko to, co chcesz."), drobne: tw("Rozdziały skopiujesz prosto do opisu. Miniaturę, tytuł i publikację robisz po swojemu."), polecenie: tw("Zmontuj odcinek poziomy. Usuń powtórzenia i dygresje. Oddziel tematy krótkimi tytułami.") },
  ],
} as const

export const kroki = {
  naglowek: tw("Trzy kroki i masz pierwszą wersję"),
  lista: [
    { plik: `${P}krok-1`, tytul: tw("Wrzuć nagrania"), opis: "Dodawanie nagrań do aplikacji" },
    { plik: `${P}krok-2`, tytul: tw("Napisz, co ma powstać"), opis: "Wpisywanie polecenia dla AI" },
    { plik: `${P}krok-3`, tytul: tw("Popraw, co chcesz"), opis: tw("Poprawka na osi czasu") },
  ],
} as const

export const ujecia = {
  naglowek: tw("Znajdzie ujęcie, w którym wyszło najlepiej"),
  dopisek: tw("Kadry ogląda AI, które podłączasz, i tylko za Twoją zgodą."),
  kadry: [1, 2, 3, 4, 5, 6, 7].map((n) => `${P}ujecie-${n}.jpg`),
  /** Który kadr wybrała aplikacja (od zera): ustawić po nagraniu N5. Drugi, żeby był widoczny na telefonie. */
  wybrany: 1,
  plik: `${P}ujecia`,
  opisFilmu: tw("Panel „Co widzę w nagraniach”: wybrane ujęcia z powodem i oceną"),
} as const

export const kontrola = {
  naglowek: tw("Powiedz, co zmienić. Albo przesuń to ręką"),
  wybor: "Przykładowe zmiany",
  podpis: "Nagrane przykłady z aplikacji",
  zmiany: [
    { plik: `${P}zmiana-1`, nazwa: tw("Skróć wstęp") },
    { plik: `${P}zmiana-2`, nazwa: "Szybsze tempo" },
    { plik: `${P}zmiana-3`, nazwa: "Mniej tekstu" },
    { plik: `${P}zmiana-4`, nazwa: tw("Przesuń ręcznie") },
  ],
} as const
