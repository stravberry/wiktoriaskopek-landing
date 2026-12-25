// Teksty części D (sekcje 6 i 7). Źródło: 1-testy-czesc-D.md, punkt 2.
import { tw } from "../ustawienia"

/** Sekcja 6: 12 stylów pokazanych na filmach. Nazwy zgodne z style.json (RolkaKit). Pliki: public/szpulka/style/styl-01…12. */
export const style = {
  naglowek: tw("To samo zdanie, zupełnie inny film"),
  dopisek: tw("60 gotowych stylów"),
  zdanie: tw("Zrób pionową rolkę z tego nagrania. Wytnij pomyłki. Dodaj napisy."),
  podpowiedz: { telefon: tw("Przesuń palcem albo wybierz styl poniżej."), komputer: tw("Użyj strzałek albo wybierz styl poniżej.") },
  przycisk: { poprzedni: "Poprzedni styl", nastepny: "Następny styl" },
  etykiety: [
    "Czysty minimal",
    "Karaoke",
    "Neon noc",
    "Editorial czerwień",
    "Podcast dynamiczny",
    "Typografia kinetyczna",
    "Paper: gazeta",
    "Luksus czarno-biały",
    "Sport i akcja",
    "Kino szerokie",
    "Adnotacje odręczne",
    "Beauty różowe złoto",
  ],
  /** Podpis pod filmem, który nie jest prawdziwym nagraniem użytkownika. */
  podpisMaterialu: "Materiał przykładowy",
} as const

/** Sekcja 7: co jeszcze potrafi. */
export const reszta = {
  naglowek: tw("Cała reszta też jest w środku"),
  kafle: {
    prompter: { tytul: "Prompter", podpis: "Scena po scenie" },
    wielkieSlowo: { tytul: "Wielkie słowo", podpis: "Za głową" },
    czystyGlos: { tytul: "Czysty głos", podpis: "Bez szumu", podpisPorownania: "Przed i po" },
    przejscia: { tytul: "Przejścia", podpis: "14 do wyboru" },
    dzwieki: { tytul: "Dźwięki", podpis: "97 dźwięków" },
    formaty: { tytul: "Formaty", podpis: "6 proporcji" },
    skroty: { tytul: "Skróty", podpis: "Klawisze" },
  },
  /** Prawdziwe skróty z osi czasu (FilmKeys.swift): usuń w lewo, przetnij, usuń w prawo, odtwórz i zatrzymaj. */
  klawisze: ["Q", "W", "E", "Spacja"],
  przyciskWszystkie: "Pokaż wszystkie funkcje",
  przyciskCzystyGlos: { przed: "Przed", po: "Po" },
  /** Pliki glos-przed i glos-po nie mają jeszcze dźwięku, więc przełącznik Przed/Po jest ukryty. Po wstawieniu prawdziwych nagrań: true. */
  czystyGlosGra: false as boolean,
  uwagaCzystyGlos: "Dźwięk włącza się dopiero po Twoim kliknięciu.",
  /** Lista z planu, punkt 4. Programista potwierdza przed scaleniem. */
  listaFunkcji: ["Ręczny montaż na warstwach", "Stop-klatka i odwrócenie", "Cięcie do rytmu", "Rozdziały do opisu", "Krótkie filmy z odcinka"],
} as const
