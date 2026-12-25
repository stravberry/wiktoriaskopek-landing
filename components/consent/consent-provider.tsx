"use client"

// Bramka zgód (06-zgody-cookies.md, pkt 1–11): nic poza niezbędnymi przed zgodą.
// Kategorie: necessary (zawsze), analytics (Vercel Analytics i własny dziennik zdarzeń w sklepie i na stronie Szpulki), marketing (na przyszłość: Piksel/CAPI — dziś nieużywane),
// external (kalendarz Cal.com). Wybór w ciasteczku `ws_consent` (niezbędne) na 6 miesięcy; dziennik na serwerze.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Analytics } from "@vercel/analytics/next"
import { track } from "@vercel/analytics"
import { BANNER_VERSION } from "@/lib/mf/config"
import { CONSENT_COOKIE as COOKIE, parseConsent, type ConsentState } from "@/lib/mf/consent"
import { localeHref } from "@/lib/routes"

type Action = "accept_all" | "reject_all" | "custom" | "withdraw"

const MAX_AGE = 182 * 24 * 60 * 60
/** Wpisy sklepu w pamięci karty (źródło wejścia, znacznik wejścia): tylko przy zgodzie na statystyki. */
const STATS_KEYS = ["mf_utm", "mf_seen"]

function read(): ConsentState | null {
  if (typeof document === "undefined") return null
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE}=`))
  if (!raw) return null
  try {
    return parseConsent(decodeURIComponent(raw.slice(COOKIE.length + 1)))
  } catch {
    return null
  }
}

function clearStats() {
  try {
    for (const k of STATS_KEYS) sessionStorage.removeItem(k)
  } catch {}
}

function write(s: ConsentState) {
  const secure = location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(s))}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${secure}`
}

const uuid = () => crypto.randomUUID()

type Ctx = { state: ConsentState | null; ready: boolean; open: () => void; grant: (cat: "external") => void }
const ConsentCtx = createContext<Ctx>({ state: null, ready: false, open: () => {}, grant: () => {} })
export const useConsent = () => useContext(ConsentCtx)

/** Czy jest teraz ważna zgoda na statystyki. Czyta zapisany wybór za każdym razem, więc cofnięcie działa od razu. */
export const hasAnalyticsConsent = () => !!read()?.analytics

/** Zdarzenie analityczne tylko po zgodzie „analytics”. */
export function trackEvent(name: string, props?: Record<string, string | number | boolean>) {
  if (read()?.analytics) track(name, props)
}

export function openConsentSettings() {
  window.dispatchEvent(new Event("consent:open"))
}

export default function ConsentProvider({ children, lang = "pl" }: { children: ReactNode; lang?: string }) {
  const [state, setState] = useState<ConsentState | null>(null)
  const [ready, setReady] = useState(false)
  const [bannerOpen, setBannerOpen] = useState(false)
  // Baner niewidoczny do załadowania jego fontów (renderuje się ukryty, więc przeglądarka je pobiera):
  // inaczej zmiana kroju przesuwa jego górną krawędź (CLS na telefonie).
  const [fontsReady, setFontsReady] = useState(false)
  useEffect(() => {
    if (bannerOpen) document.fonts.ready.then(() => setFontsReady(true))
  }, [bannerOpen])
  // Niski ekran telefonu: przewija się sam tekst banera (app/globals.css, .zgody-tekst). „dalej” = poniżej jest jeszcze tekst.
  const tekst = useRef<HTMLParagraphElement>(null)
  const [przewijanie, setPrzewijanie] = useState({ jest: false, dalej: false })
  const zmierz = useCallback(() => {
    const el = tekst.current
    if (!el) return
    const jest = el.scrollHeight > el.clientHeight + 1
    const dalej = jest && el.scrollTop + el.clientHeight < el.scrollHeight - 2
    setPrzewijanie((p) => (p.jest === jest && p.dalej === dalej ? p : { jest, dalej }))
  }, [])
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [draft, setDraft] = useState({ analytics: false, marketing: false, external: false })
  const pathname = usePathname()
  // Strona główna ma od 27.11 własną stopkę z linkiem „Ustawienia cookies” (components/home/home.tsx), więc pływający przycisk nie jest potrzebny.
  // Landing Szpulki na telefonie: krótszy tekst banera, bo pełny zasłania film na pierwszym ekranie. Komputer i inne strony bez zmian.
  const krotki = /^(\/pl)?\/szpulka\/?$/.test(pathname ?? "")
  const noFooter = false && pathname === localeHref(lang, "/")

  useEffect(() => {
    const el = tekst.current
    if (!el) return
    const o = new ResizeObserver(zmierz)
    o.observe(el)
    return () => o.disconnect()
  }, [bannerOpen, settingsOpen, krotki, zmierz])

  useEffect(() => {
    const s = read()
    if (!s?.analytics) clearStats()
    setState(s)
    setBannerOpen(!s)
    setReady(true)
    const onOpen = () => {
      const cur = read()
      setDraft({ analytics: !!cur?.analytics, marketing: !!cur?.marketing, external: !!cur?.external })
      setSettingsOpen(true)
    }
    window.addEventListener("consent:open", onOpen)
    return () => window.removeEventListener("consent:open", onOpen)
  }, [])

  const save = useCallback(
    (choice: { analytics: boolean; marketing: boolean; external: boolean }, action: Action, source: "banner" | "settings") => {
      const prev = read()
      const next: ConsentState = { id: prev?.id ?? uuid(), v: BANNER_VERSION, ...choice, t: Date.now() }
      write(next)
      if (!choice.analytics) clearStats()
      setState(next)
      setBannerOpen(false)
      setSettingsOpen(false)
      void fetch("/api/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({ eventId: uuid(), consentId: next.id, action, source, lang, path: location.pathname, ...choice }),
      }).catch(() => {})
      // Cofnięcie zgody: przeładowanie usuwa załadowane skrypty (Vercel Analytics, ramka Cal.com).
      const withdrew = (prev?.analytics && !choice.analytics) || (prev?.external && !choice.external) || (prev?.marketing && !choice.marketing)
      if (withdrew) setTimeout(() => location.reload(), 150)
    },
    [lang],
  )

  const grant = useCallback(
    (cat: "external") => {
      const cur = read()
      save({ analytics: !!cur?.analytics, marketing: !!cur?.marketing, external: cat === "external" ? true : !!cur?.external }, "custom", "settings")
    },
    [save],
  )

  const all = { analytics: true, marketing: true, external: true }
  const none = { analytics: false, marketing: false, external: false }
  const btn = "min-h-11 rounded-full px-3 text-[14px] font-semibold border-2 border-[#1d1d1f] transition-colors md:text-[15px]"
  const linki = (
    <>
      <Link href="/polityka-prywatnosci" className="underline underline-offset-2">Polityka prywatności</Link> ·{" "}
      <button type="button" className="font-semibold underline underline-offset-2" onClick={() => { setDraft(none); setSettingsOpen(true) }}>Ustawienia</button>
    </>
  )

  return (
    <ConsentCtx.Provider value={{ state, ready, open: () => window.dispatchEvent(new Event("consent:open")), grant }}>
      {children}
      {state?.analytics && <Analytics />}
      {ready && noFooter && state && (
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("consent:open"))}
          className="fixed bottom-3 left-3 z-[90] rounded-full bg-black/70 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur"
        >
          Ustawienia cookies
        </button>
      )}

      {/* Niski baner (audyt Ecom P1.1): na niskim telefonie ok. 160 px, nie zasłania głównego przycisku ani formularza zamówienia. Wersja banera: BANNER_VERSION. */}
      {bannerOpen && !settingsOpen && (
        <div role="dialog" aria-modal="false" aria-labelledby="consent-title" style={fontsReady ? undefined : { visibility: "hidden" }} className="zgody fixed inset-x-2 bottom-2 z-[100] mx-auto max-w-[760px] rounded-[22px] bg-white p-3 text-[#1d1d1f] shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_16px_48px_-12px_rgba(0,0,0,0.5)] md:bottom-4 md:p-5">
          <p ref={tekst} onScroll={zmierz} tabIndex={przewijanie.jest ? 0 : undefined} data-dalej={przewijanie.dalej || undefined} className={`${krotki ? "" : "zgody-tekst "}text-[14px] leading-[1.35] text-[#3a3a3f] md:text-[15px] md:leading-[1.45]`}>
            <strong id="consent-title" className="text-[#1d1d1f]">Wiktoria Skopek: pliki cookies.</strong>{" "}
            {krotki && <span className="md:hidden">Za zgodą włączymy statystyki (Vercel Analytics i własny dziennik zdarzeń w sklepie i na stronie Szpulki) i kalendarz (Cal.com). Zgodę cofniesz w stopce.</span>}
            <span className={krotki ? "max-md:hidden" : undefined}>Niezbędne pliki zapewniają działanie strony i zakupów. Za zgodą
            włączymy statystyki (Vercel Analytics i własny dziennik zdarzeń w sklepie i na stronie Szpulki) i kalendarz rezerwacji (Cal.com). Zgodę zmienisz lub cofniesz w „Ustawieniach cookies” w stopce, a zapisywanie
            plików ograniczysz też w przeglądarce. Strona działa także po odrzuceniu.</span>
            {krotki && <span className="md:hidden">{" "}{linki}</span>}
          </p>
          <div className="md:mt-3 md:flex md:items-center md:justify-between md:gap-6">
            <p className={`zgody-linki text-[14px] text-[#3a3a3f] md:text-[15px] ${krotki ? "max-md:hidden" : ""}`}>{linki}</p>
            <div className={`grid grid-cols-2 gap-2 md:w-[400px] ${krotki ? "max-md:mt-2" : ""}`}>
              <button type="button" className={`${btn} bg-[#1d1d1f] text-white`} onClick={() => save(all, "accept_all", "banner")}>Akceptuję wszystkie</button>
              <button type="button" className={`${btn} bg-[#1d1d1f] text-white`} onClick={() => save(none, "reject_all", "banner")}>Odrzucam wszystkie</button>
            </div>
          </div>
        </div>
      )}

      {settingsOpen && (
        <div className="fixed inset-0 z-[110] grid place-items-center bg-black/50 p-3" role="dialog" aria-modal="true" aria-labelledby="consent-settings-title">
          <div className="max-h-[90dvh] w-full max-w-[640px] overflow-y-auto rounded-[24px] bg-white p-6 text-[#1d1d1f]">
            <h2 id="consent-settings-title" className="text-[21px] font-bold">Ustawienia cookies</h2>
            {[
              { key: null, title: "Niezbędne (zawsze włączone)", text: "Zapamiętanie Twojego wyboru (ws_consent, 6 miesięcy), logowanie do konta MontageFrames (mf_session, httpOnly, 30 dni), płatność w Stripe po przejściu na stronę Stripe. Dostawcy: Vercel (hosting), Stripe." },
              { key: "analytics" as const, title: "Statystyki", text: "Vercel Analytics: liczba odwiedzin i zdarzenia na stronie, np. kroki zakupu; dane zbiorcze. Dostawca: Vercel Inc. (USA). W sklepie MontageFrames i na stronie Szpulki nasz własny dziennik zapisuje też wejścia, kliknięcia i to, czy ekran jest telefonem czy komputerem. W sklepie także źródło wejścia (utm_, fbclid; w pamięci karty przeglądarki) i, jeśli jesteś zalogowany/-a, skrót (hash) adresu e-mail. Po co: żeby ocenić, co na stronie jest przydatne i z której kampanii przyszedł zakup. Dziennik przechowujemy 14 miesięcy. Bez plików cookies." },
              { key: "external" as const, title: "Treści zewnętrzne", text: "Kalendarz rezerwacji Cal.com na stronie. Po włączeniu Cal.com może zapisywać własne pliki i odczytywać dane przeglądarki. Dostawca: Cal.com, Inc. (USA)." },
              { key: "marketing" as const, title: "Marketing", text: "Dziś nie używamy żadnych narzędzi reklamowych (np. Piksela Meta). Jeśli je dodamy, zapytamy ponownie." },
            ].map((c) => (
              <div key={c.title} className="mt-5 flex items-start justify-between gap-4 border-t border-black/10 pt-5">
                <div>
                  <h3 className="text-[17px] font-semibold">{c.title}</h3>
                  <p className="mt-1 text-[15px] leading-[1.5] text-[#3a3a3f]">{c.text}</p>
                </div>
                {c.key ? (
                  <input
                    type="checkbox"
                    role="switch"
                    aria-label={c.title}
                    checked={draft[c.key]}
                    onChange={(e) => setDraft((d) => ({ ...d, [c.key!]: e.target.checked }))}
                    className="mt-1 size-6 shrink-0 accent-[#ff6a13]"
                  />
                ) : (
                  <span className="mt-1 text-[15px] font-semibold text-[#5c5c62]">zawsze</span>
                )}
              </div>
            ))}
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <button type="button" className={`${btn} bg-white`} onClick={() => save(draft, state ? (draft.analytics || draft.external || draft.marketing ? "custom" : "withdraw") : "custom", "settings")}>Zapisz wybór</button>
              <button type="button" className={`${btn} bg-[#1d1d1f] text-white`} onClick={() => save(none, state ? "withdraw" : "reject_all", "settings")}>Odrzucam wszystkie</button>
              <button type="button" className={`${btn} bg-[#1d1d1f] text-white`} onClick={() => save(all, "accept_all", "settings")}>Akceptuję wszystkie</button>
            </div>
          </div>
        </div>
      )}
    </ConsentCtx.Provider>
  )
}
