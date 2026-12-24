// Teksty części C (sekcje 8 i 9). Zgoda i informacja pod formularzem zaakceptowane przez Prawnika 24.12.2026:
// zmiana treści zgody = nowa ZGODA.wersja.
import { NAZWA, tw } from "../ustawienia"

export const pytania = {
  naglowek: tw("Kto to robi i odpowiedzi na pytania"),
  zdjecie: "/images/dsc5980-enhanced-nr.jpg",
  alt: "Wiktoria Skopek",
  // Do akceptacji Wiktorii przy podglądzie: tylko fakty już opublikowane na stronie głównej.
  zdania: [
    tw("Cześć, tu Wiktoria. Na co dzień robię nagrania, montaż i reklamy Meta dla małych firm."),
    tw(`${NAZWA.m} to moja aplikacja do montażu filmów z AI, na początek na Maca.`),
  ],
  wymagania: tw("Wymagania: Mac z układem Apple (M1 lub nowszym) i macOS 26. Wersja na iPhone'a jest w przygotowaniu."),
  lista: [
    { id: "nagrania", q: "Co z moimi nagraniami?", schemat: true, a: tw(`${NAZWA.m} przegląda je na Twoim Macu i całe filmy zostają u Ciebie. Jeśli podłączysz zewnętrzne AI, za Twoją zgodą dostanie tekst wypowiedzi, a po osobnej zgodzie także małe kadry.`) },
    { id: "czy-zadziala", q: tw("Czy zadziała u mnie?"), a: tw("Wersja testowa działa na Macach z układem Apple (M1 lub nowszym) i systemem macOS 26. Wersja na iPhone'a jest w przygotowaniu.") },
    { id: "konto-ai", q: "Czy potrzebuję konta AI?", a: tw("Do montażu z AI podłączasz własne konto Claude albo pobierasz darmowy model, który działa na Twoim Macu. Ręcznie montujesz bez AI.") },
    { id: "cena", q: "Ile to kosztuje?", a: tw("Ceny jeszcze nie ma. Zapis na listę do niczego nie zobowiązuje. Jeśli podłączysz własne konto AI, jego dostawca może naliczać opłaty.") },
    { id: "nie-umiem", q: tw("Nie umiem montować. Dam radę?"), a: tw("Zaczynasz od opisu zwykłymi słowami. Poprawki też możesz napisać w rozmowie.") },
    { id: "po-swojemu", q: "Co, jeśli AI zrobi to po swojemu?", a: tw("Pierwszą wersję układa AI, ale każdy element zostaje na osi. Możesz go przesunąć, zmienić albo usunąć.") },
  ],
  schemat: {
    zostaje: { tytul: "Zostaje na Macu", rzeczy: ["Całe filmy", "Dźwięk", "Gotowy montaż"] },
    wychodzi: { tytul: "Wychodzi po zgodzie", rzeczy: ["Tekst wypowiedzi", "Małe kadry (osobna zgoda)"] },
  },
}

export const SPRZET = [
  { id: "mac-apple", nazwa: "Mac M1 lub nowszy" },
  { id: "mac-intel", nazwa: "Mac z Intelem" },
  { id: "iphone", nazwa: "iPhone" },
  { id: "inny", nazwa: "Inny sprzęt" },
] as const

export const ZGODA = {
  wersja: "szpulka-testy-2026-12-24-2",
  tekst: `Chcę dostawać od Wiktorii Skopek maile o testach i starcie ${NAZWA.d}, w tym informacje handlowe o tej aplikacji. Zgoda jest dobrowolna. Mogę ją wycofać w każdej chwili linkiem w każdym mailu.`,
}

export const zapis = {
  naglowek: tw("Masz nagrania. Zrób z nich film"),
  email: "Twój e-mail",
  cel: "Co chcesz montować?",
  opcjonalne: "(opcjonalnie)",
  wysylam: "Zapisuję…",
  wyslane: tw("Prawie gotowe. Kliknij link w mailu, który właśnie wysłaliśmy."),
  potwierdzTytul: "Jeszcze jedno kliknięcie",
  potwierdz: "Potwierdzam zapis",
  naLiscie: "Jesteś na liście.",
  polecenia: tw(`Trzy polecenia na start. Skopiuj i wklej w ${NAZWA.ms}.`),
  kopiuj: "Kopiuj",
  skopiowane: "Skopiowane",
  sprzet: "Na czym będziesz montować?",
  dzieki: "Zapisane, dzięki.",
  wypisTytul: "Wypisanie z listy",
  wypisz: "Wypisz mnie",
  wypisano: "Gotowe. Nie będziemy już pisać.",
  nieMa: "Tego adresu nie ma już na liście albo link jest niepełny.",
  zlyLink: "Ten link nie działa. Mógł wygasnąć po 7 dniach. Wpisz adres jeszcze raz.",
  bledy: {
    email: "Wpisz poprawny adres e-mail.",
    zgoda: "Zaznacz zgodę, żebyśmy mogli napisać.",
    zapis: "Nie udało się zapisać. Spróbuj ponownie za chwilę.",
  },
}

export const POLECENIA = [
  { tytul: "Rolka", tekst: "Zrób pionową rolkę z tego nagrania. Zacznij od najmocniejszego zdania. Wytnij pauzy i pomyłki. Dodaj czytelne napisy. Zakończ jedną prośbą do widza." },
  { tytul: "Wakacje", tekst: "Zrób film z wyjazdu w kolejności zdarzeń. Wybierz ujęcia z ludźmi, śmiechem i widokami. Pomiń nieostre i powtórzone. Zakończ spokojnym ujęciem." },
  { tytul: "YouTube", tekst: "Zmontuj odcinek poziomy. Na początku pokaż, czego widz się dowie. Usuń powtórzenia i dygresje. Oddziel tematy krótkimi tytułami." },
]
