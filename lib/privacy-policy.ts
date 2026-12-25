// Polityka prywatności i cookies wiktoriaskopek.pl — SZKIC 25.11.2026, zgodny ze stanem faktycznym strony po wdrożeniu sklepu.
// Wersja: POLICY_VERSION w lib/mf/config.ts (zapisywana w dzienniku zgód). Nie jest poradą prawną.
import { SELLER } from "./mf/config.ts"

export const PRIVACY_UPDATED = "26 grudnia 2026 (wersja polityka-2026-12-26-1: dodana lista oczekujących w sklepie MontageFrames)"

export const PRIVACY_SECTIONS: { title: string; items: string[] }[] = [
  {
    title: "1. Administrator",
    items: [
      `Administratorem danych jest ${SELLER.name}, ${SELLER.address}, ${SELLER.form}. Kontakt: ${SELLER.email}, tel. ${SELLER.phone}.`,
    ],
  },
  {
    title: "2. Jakie dane i po co",
    items: [
      "Formularz kontaktowy: imię, e-mail, telefon, profil w social media, przedział przychodów i treść wiadomości — żeby odpowiedzieć na zapytanie (art. 6 ust. 1 lit. b i f RODO).",
      "Zakup MontageFrames: e-mail, imię i nazwisko lub nazwa firmy, adres rozliczeniowy, opcjonalnie login GitHub, dane zamówienia, treść i czas złożonych oświadczeń (regulamin, zgoda na natychmiastowe dostarczenie treści cyfrowej) — żeby zawrzeć i wykonać umowę, dostarczyć program i aktualizacje (art. 6 ust. 1 lit. b), spełnić obowiązki prawne (lit. c) oraz bronić się przed roszczeniami (lit. f). Danych karty ani kodu BLIK nie otrzymujemy: obsługuje je Stripe.",
      "Konto MontageFrames: e-mail i jednorazowe tokeny logowania (przechowujemy tylko ich skrót) — żeby udostępnić poradnik, pobieranie i dostęp do repozytorium (lit. b).",
      "Formularz „Odstąp od umowy”: imię i nazwisko, e-mail, numer zamówienia i treść oświadczenia (lit. c).",
      "Zgody na cookies: losowy identyfikator zgody, data, wybór kategorii, wersja banera i polityki, język i adres podstrony. Bez adresu IP i bez odcisku przeglądarki (lit. c w zw. z art. 7 ust. 1 RODO).",
      "Darmowa próba MontageFrames: e-mail, ustawienia marki (nazwa, kolory, font, styl, opcjonalnie logo, ton i odbiorcy), nagranie, które wgrywasz, i gotowa rolka próbna ze znakiem wodnym, a także treść i czas zgody na przetworzenie nagrania — żeby zmontować próbną rolkę (lit. b, a dla nagrania z Twoim wizerunkiem i głosem także Twoja zgoda, lit. a). Wgrywasz nagranie tylko z sobą albo z osobami, które się na to zgodziły. Montaż próby wykonuje program MontageFrames na komputerze administratora, a transkrypcja działa lokalnie, bez zewnętrznych usług AI.",
      "Lista oczekujących w sklepie MontageFrames (gdy zakup nie jest jeszcze dostępny): e-mail, treść zgody, data zapisu i skrót (hash) adresu IP. E-mail służy do tego, żeby napisać o starcie sprzedaży oraz wysyłać nowości i oferty Wiktorii Skopek, na podstawie Twojej zgody (lit. a). Skrót IP ogranicza liczbę zapisów i chroni formularz przed nadużyciami, a treść i data zgody pozwalają wykazać, że ją mieliśmy (lit. f). Zapis jest dobrowolny, ale bez e-maila nie możemy Cię powiadomić. Zgodę cofniesz w każdej chwili, pisząc na adres z sekcji 1, a także linkiem w każdym mailu, który wyślemy; nie wpływa to na zgodność z prawem wcześniejszego przetwarzania.",
      "Dziennik zdarzeń sprzedaży po stronie serwera (zapis na próbę, etapy próby, rozpoczęcie płatności, zakup): bez plików cookies i bez identyfikatora urządzenia, ze skrótem (hash) adresu e-mail, jeśli go znamy, żeby mierzyć działanie sklepu i próby (lit. f). Tylko po Twojej zgodzie na statystyki zapisujemy w nim też wejście na stronę sklepu, kliknięcia (np. „Kup”, darmowa próba), braki w formularzu zamówienia, kroki i błędy próby w przeglądarce, to, czy ekran jest telefonem czy komputerem, oraz źródło wejścia z adresu strony (parametry utm_ i informację, że był fbclid, czyli identyfikator kliknięcia z Facebooka lub Instagrama), a dla zalogowanych także skrót adresu e-mail (lit. a). Pełne źródło wejścia (utm_ i fbclid), także tylko po tej zgodzie, w sklepie trzymamy w pamięci karty przeglądarki (sessionStorage, znika po zamknięciu karty) i dopisujemy do próby, zamówienia i zgłoszenia audytu Instagrama, żeby wiedzieć, z której kampanii przyszły (lit. a). Na stronie Szpulki, tylko po Twojej zgodzie na statystyki, zapisujemy kliknięcia (przycisk, zakładka, film, pytanie, formularz) i to, czy ekran jest telefonem czy komputerem, żeby ocenić, co na stronie jest przydatne (lit. a).",
      "Darmowy audyt Instagrama: szczegóły w sekcji 8.",
      "Ochrona formularzy przed botami (formularz kontaktowy, zapis na darmową próbę, formularz odstąpienia, darmowy audyt Instagrama, zapis na testy Szpulki): Cloudflare Turnstile sprawdza, czy formularz wysyła człowiek. Przetwarza przy tym adres IP i techniczne cechy przeglądarki i urządzenia, a nam przekazuje tylko wynik sprawdzenia — żeby chronić formularze przed spamem i nadużyciami (lit. f). Bez tego sprawdzenia formularza nie da się wysłać.",
      "Statystyki odwiedzin (Vercel Analytics) — tylko po Twojej zgodzie (lit. a). Marketing e-mail — tylko po osobnej zgodzie przy zamówieniu, przy zapisie na próbę, przy zapisie na listę oczekujących w sklepie, przy audycie Instagrama albo przy zapisie na testy Szpulki (lit. a).",
    ],
  },
  {
    title: "3. Pliki cookies i podobne technologie",
    items: [
      "Niezbędne (bez zgody): ws_consent — zapamiętuje Twój wybór, 6 miesięcy; mf_session — logowanie do konta MontageFrames, httpOnly, 30 dni.",
      "Niezbędne zabezpieczenie formularzy (bez zgody): Cloudflare Turnstile uruchamia się tylko na stronach z formularzem (kontakt, darmowa próba, odstąpienie, darmowy audyt Instagrama na stronie głównej, zapis na testy Szpulki) i odczytuje techniczne dane przeglądarki potrzebne do sprawdzenia, czy to nie bot. Nie służy do śledzenia ani reklam.",
      "Statystyki (po zgodzie): Vercel Analytics — zbiorcze statystyki odwiedzin bez plików cookies, dostawca Vercel Inc. Własny dziennik zdarzeń w sklepie MontageFrames i na stronie Szpulki. W sklepie używa pamięci karty przeglądarki (sessionStorage): mf_utm (źródło wejścia) i mf_seen (znacznik, że wejście już policzono). Oba wpisy znikają po zamknięciu karty albo po wycofaniu zgody.",
      "Treści zewnętrzne (po zgodzie lub kliknięciu „Pokaż kalendarz”): kalendarz Cal.com, który może zapisywać własne pliki i odczytywać dane przeglądarki, dostawca Cal.com, Inc.",
      "Marketing: dziś nie używamy narzędzi reklamowych (np. Piksela Meta ani Google Ads). Jeśli je dodamy, poprosimy o zgodę ponownie.",
      "Zgodę zmienisz lub cofniesz w każdej chwili linkiem „Ustawienia cookies” w stopce strony. Cofnięcie nie wpływa na zgodność z prawem wcześniejszego przetwarzania. Zapisywanie plików możesz też ograniczyć w ustawieniach przeglądarki.",
      "Czcionki strony są hostowane na naszym serwerze: ich wyświetlenie nie wysyła danych do zewnętrznych dostawców.",
    ],
  },
  {
    title: "4. Odbiorcy danych",
    items: [
      "Vercel Inc. (hosting strony, statystyki po zgodzie), Stripe Payments Europe Ltd. (płatności), Resend / Plus Five Five, Inc. (wysyłka maili), Supabase, Inc. (baza zamówień oraz pliki darmowej próby, serwery w UE — Frankfurt), GitHub, Inc. (dostęp do repozytorium programu, jeśli podasz login GitHub), Cal.com, Inc. (kalendarz, po zgodzie), Cloudflare, Inc. (ochrona formularzy przed botami: Turnstile), OpenAI Ireland Ltd. (model AI, który redaguje tekst audytu Instagrama), Meta Platforms Ireland Ltd. (źródło publicznych danych profilu do audytu: Instagram API). Jeśli zgodzisz się na statystyki, Stripe dostaje z zamówieniem także źródło wejścia (utm_, fbclid).",
      "Część dostawców ma siedzibę w USA. Dane trafiają tam na podstawie decyzji Komisji Europejskiej o odpowiednim stopniu ochrony (EU-US Data Privacy Framework) albo standardowych klauzul umownych.",
      "Dane możemy przekazać organom państwa, gdy wymaga tego prawo.",
    ],
  },
  {
    title: "5. Jak długo przechowujemy dane",
    items: [
      "Zamówienia i oświadczenia złożone przy zakupie: 6 lat od końca roku, w którym zawarto umowę (dokumentacja sprzedaży i przedawnienie roszczeń).",
      "Dziennik zgód cookies: 5 lat od wygaśnięcia lub cofnięcia zgody.",
      "Tokeny logowania: do wygaśnięcia (30 minut lub 72 godziny), potem usuwamy je przy okresowym czyszczeniu bazy.",
      "Formularz kontaktowy: do czasu obsługi zapytania, a potem do 12 miesięcy.",
      "Darmowa próba: nagranie i logo usuwamy zaraz po zmontowaniu rolki, najpóźniej po 24 godzinach; rolkę próbną i plik marki po 7 dniach. Zapis próby (e-mail, ustawienia marki, stan, zgoda) przechowujemy, dopóki prowadzimy próby, żeby pilnować limitu jednej próby na adres — możesz zażądać jego usunięcia.",
      "Lista oczekujących w sklepie: skrót IP usuwamy po 7 dniach (czyszczenie działa raz dziennie). E-mail, treść zgody i datę zapisu przechowujemy, aż cofniesz zgodę, najdłużej 24 miesiące od zapisu. Po cofnięciu zgody nie wysyłamy już maili, a e-mail, treść zgody oraz daty zapisu i cofnięcia przechowujemy jeszcze 5 lat jako dowód zgody.",
      "Dziennik zdarzeń sprzedaży i źródło wejścia przy próbie: 14 miesięcy. Źródło zapisane przy zamówieniu przechowujemy razem z zamówieniem, a przy audycie Instagrama usuwamy najpóźniej po 30 dniach.",
      "Darmowy audyt Instagrama: niepotwierdzone zgłoszenia usuwamy po 7 dniach, pobrane dane profilu po 7 dniach, gotowy audyt po 30 dniach. Po 30 dniach zgłoszenie anonimizujemy (usuwamy e-mail, nazwę profilu, liczby, źródło wejścia i skrót IP), zostają tylko zbiorcze statystyki. Zgodę na porady i jej potwierdzenie przechowujemy do wypisu, a potem 5 lat jako dowód zgody.",
      "Oświadczenia o odstąpieniu: 6 lat od końca roku, w którym je złożono.",
      "Lista testów Szpulki: szczegóły w sekcji 9.",
    ],
  },
  {
    title: "6. Twoje prawa",
    items: [
      "Masz prawo dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia, sprzeciwu wobec przetwarzania na podstawie uzasadnionego interesu oraz cofnięcia zgody w każdej chwili.",
      `Napisz na ${SELLER.email}. Możesz też złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa).`,
      "Podanie danych przy zakupie jest dobrowolne, ale bez e-maila nie możemy dostarczyć programu. Nie podejmujemy decyzji wywołujących wobec Ciebie skutki prawne wyłącznie automatycznie. Odpowiedzi z formularza audytu (typ profilu, kto robi rolki, budżet) służą tylko do wyboru jednej propozycji na końcu maila z audytem.",
    ],
  },
  {
    title: "7. Zmiany polityki",
    items: [
      "Każdą wersję tej polityki archiwizujemy w repozytorium strony z datą obowiązywania. Przy istotnej zmianie celów lub dostawców ponownie zapytamy o zgodę na cookies.",
    ],
  },
  {
    title: "8. Darmowy audyt Instagrama",
    items: [
      "Jakie dane: nazwa profilu na Instagramie, e-mail, odpowiedzi z formularza (typ profilu, kto robi rolki, miesięczny budżet na marketing), Twoje oświadczenie, że to Twój profil albo profil firmy, którym zarządzasz, opcjonalnie 4 liczby z panelu Instagrama (obserwujący, średnie wyświetlenia rolki, publikacje i rolki z 30 dni), skrót (hash) adresu IP do limitu zgłoszeń oraz, tylko po Twojej zgodzie na statystyki, źródło wejścia z adresu strony (utm_ i fbclid). Robimy audyt tylko Twojego profilu albo profilu firmy, którym zarządzasz.",
      "Publiczne dane profilu: przez oficjalne API Meta (Instagram, funkcja Business Discovery) pobieramy publiczne dane konta firmowego lub twórcy: nazwę, opis (bio), link, liczbę obserwujących i publikacji oraz ostatnie publikacje (data, typ, podpis, liczba polubień, komentarzy i wyświetleń rolek). Nie pobieramy danych z kont osobistych ani statystyk z panelu (zasięg, zapisy, udostępnienia). Nie logujemy się na Twoje konto.",
      "Po co i na jakiej podstawie: żeby przygotować audyt, o który prosisz, i wysłać go mailem (art. 6 ust. 1 lit. b RODO); żeby na końcu maila zaproponować jedną dopasowaną ofertę Wiktorii na podstawie Twoich odpowiedzi oraz chronić formularz przed nadużyciami (lit. f, uzasadniony interes). Źródło wejścia zapisujemy tylko po Twojej zgodzie na statystyki, żeby wiedzieć, z której kampanii przychodzą zgłoszenia (lit. a). Bez niej audyt działa tak samo. Wyniki liczymy w kodzie, a tekst audytu redaguje model AI firmy OpenAI na podstawie tych wyników, bio i podpisów rolek. Pierwsze audyty czyta i zatwierdza osobiście Wiktoria. Według warunków OpenAI dane przesyłane przez API nie służą do trenowania modeli.",
      "Porady e-mail (dobrowolne): tylko po zaznaczeniu osobnej zgody albo kliknięciu „Zapisuję się” i po potwierdzeniu adresu linkiem (lit. a). Audyt dostajesz bez względu na tę zgodę. Zgodę cofniesz w każdej chwili linkiem „Wypisz się” w każdym mailu. Zapisujemy treść i wersję zgody oraz daty udzielenia, potwierdzenia i cofnięcia.",
      "Masz prawo sprzeciwu wobec przetwarzania opartego na uzasadnionym interesie (art. 21 RODO). Jeśli ktoś zgłosił do audytu Twój profil bez Twojej wiedzy, napisz na adres z sekcji 1: usuniemy zgłoszenie i dane.",
    ],
  },
  {
    title: "9. Lista testów Szpulki",
    items: [
      "Ta sekcja dotyczy osób, które zapiszą się na testy Szpulki. Dopóki formularz zapisu nie jest dostępny na stronie, nie zbieramy tych danych.",
      "Jakie dane: e-mail, treść i wersja zgody, daty zapisu, potwierdzenia i wypisania, skrót (hash) adresu IP, jeśli odpowiesz, co i na jakim sprzęcie chcesz montować, oraz, tylko po Twojej zgodzie na statystyki, źródło wejścia z adresu strony (utm_).",
      "Po co i na jakiej podstawie: żeby pisać o testach i starcie Szpulki, w tym wysyłać informacje handlowe o niej, na podstawie Twojej zgody (art. 6 ust. 1 lit. a RODO). Źródło wejścia pokazuje, skąd przychodzą zapisy; zapisujemy je tylko po osobnej zgodzie na statystyki (lit. a). Na podstawie uzasadnionego interesu (lit. f): skrót IP chroni formularz przed nadużyciami, odpowiedzi pomagają zaplanować testy, a dowód zgody pozwala wykazać, że ją mieliśmy, i bronić się przed roszczeniami. Podanie danych jest dobrowolne, ale bez e-maila nie możemy Cię zapisać.",
      "Potwierdzenie i wypisanie: wysyłamy jeden mail z linkiem ważnym 7 dni. Bez potwierdzenia nie piszemy więcej. Zgodę wycofasz w każdej chwili linkiem w każdym mailu; nie wpływa to na zgodność z prawem wcześniejszego przetwarzania.",
      "Jak długo: niepotwierdzone zapisy i skrót IP usuwamy po 7 dniach (czyszczenie działa raz dziennie). Potwierdzone dane trzymamy, aż się wypiszesz albo zamkniemy listę po starcie Szpulki. Potem usuwamy odpowiedzi i źródło wejścia, a e-mail, treść i wersję zgody oraz daty przechowujemy jeszcze 5 lat jako dowód zgody.",
      "Masz prawo sprzeciwu wobec przetwarzania opartego na uzasadnionym interesie (art. 21 RODO). Odbiorców danych opisuje sekcja 4, a pozostałe prawa sekcja 6.",
    ],
  },
]
