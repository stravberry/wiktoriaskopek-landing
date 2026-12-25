"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { hasAnalyticsConsent } from "@/components/consent/consent-provider"
import { Turnstile, TURNSTILE_SITE_KEY } from "@/components/turnstile"
import { SELLER } from "@/lib/mf/config"
import { Przycisk } from "../przycisk"
import { Sekcja } from "../sekcja"
import { KOTWICE, NAZWA, PRZYCISK, ZASTOSOWANIA, type Zastosowanie } from "../ustawienia"
import { useWybor } from "../wybor"
import { zdarzenie } from "../zdarzenie"
import kciuk from "./img/kciuk.webp"
import kulka from "./img/kulka.webp"
import powitanie from "./img/powitanie-duza.webp"
import { POLECENIA, SPRZET, ZGODA, zapis } from "./teksty"
import "./zapis.css"

type Widok = "formularz" | "wyslane" | "potwierdz" | "lista" | "wypis" | "wypisano"
type Blad = { pole: "email" | "zgoda" | "zapis"; tekst: string }

const post = async (url: string, body: unknown) => {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
  const data = (await res.json().catch(() => ({}))) as { error?: string }
  return { ok: res.ok, status: res.status, error: data.error }
}

/** Sekcja 9: zapis na testy (część C). `zapisy` = false: bez pola e-mail, przycisk prowadzi do sekcji 3. */
export function Zapis({ zapisy }: { zapisy: boolean }) {
  const [widok, setWidok] = useState<Widok>("formularz")
  const [link, setLink] = useState("")
  const [email, setEmail] = useState("")
  // undefined = w formularzu nic nie kliknięto, więc obowiązuje wybór z sekcji 2.
  const [klikniety, setKlikniety] = useState<Zastosowanie | null | undefined>(undefined)
  const zSekcji = useWybor()
  const cel = klikniety === undefined ? zSekcji : klikniety
  const [zgoda, setZgoda] = useState(false)
  const [blad, setBlad] = useState<Blad | null>(null)
  const [wysylam, setWysylam] = useState(false)
  const [token, setToken] = useState<string | null>(null)
  const [reset, setReset] = useState(0)
  const [skopiowane, setSkopiowane] = useState<string | null>(null)
  const [sprzet, setSprzet] = useState<string | null>(null)
  const [widac, setWidac] = useState(false)
  const os = useRef<HTMLDivElement>(null)
  const zaczal = useRef(false)

  // Linki z maila: ?potwierdz= / ?wypis=. Token znika z paska adresu.
  useEffect(() => {
    const q = new URLSearchParams(location.search)
    const p = q.get("potwierdz"), w = q.get("wypis")
    if (!p && !w) return
    // Po pierwszym rysowaniu: serwer nie zna tych parametrów, więc stan ustawiamy dopiero w przeglądarce.
    queueMicrotask(() => { setLink(p ?? w ?? ""); setWidok(p ? "potwierdz" : "wypis") })
    q.delete("potwierdz"); q.delete("wypis")
    history.replaceState(null, "", `${location.pathname}${q.size ? `?${q}` : ""}#${KOTWICE.zapis}`)
  }, [])

  // Kulka toczy się raz, gdy oś pojawi się na ekranie.
  useEffect(() => {
    if (!os.current) return
    const io = new IntersectionObserver(([w]) => { if (w.isIntersecting) { setWidac(true); io.disconnect() } }, { threshold: 0.6 })
    io.observe(os.current)
    return () => io.disconnect()
  }, [])

  const start = () => { if (!zaczal.current) { zaczal.current = true; zdarzenie("szp_form_start") } }

  async function wyslij(e: FormEvent) {
    e.preventDefault()
    setBlad(null)
    if (!/^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(email.trim())) return setBlad({ pole: "email", tekst: zapis.bledy.email })
    if (!zgoda) return setBlad({ pole: "zgoda", tekst: zapis.bledy.zgoda })
    setWysylam(true)
    // Źródło wejścia czytamy z adresu dopiero po zgodzie na statystyki. Bez fbclid i bez pamięci karty ze sklepu, więc nie getUtm().
    const utm = hasAnalyticsConsent() ? Object.fromEntries([...new URLSearchParams(location.search)].filter(([k]) => k.startsWith("utm_"))) : {}
    const r = await post("/api/szpulka/zapis", { email, cel, zgoda, wersja: ZGODA.wersja, utm, turnstileToken: token }).catch(() => null)
    setWysylam(false)
    if (r?.ok) { zdarzenie("szp_signup", cel ?? undefined); return setWidok("wyslane") }
    setReset((n) => n + 1)
    setBlad({ pole: "zapis", tekst: r?.error || zapis.bledy.zapis })
  }

  async function potwierdz(hw?: string) {
    setBlad(null); setWysylam(true)
    const r = await post("/api/szpulka/potwierdz", { token: link, sprzet: hw }).catch(() => null)
    setWysylam(false)
    if (r?.ok) { if (hw) setSprzet(hw); return setWidok("lista") }
    if (r?.status === 404) { setWidok("formularz"); return setBlad({ pole: "zapis", tekst: zapis.zlyLink }) }
    setBlad({ pole: "zapis", tekst: r?.error || zapis.bledy.zapis })
  }

  async function wypisz() {
    setBlad(null); setWysylam(true)
    const r = await post("/api/szpulka/wypis", { token: link }).catch(() => null)
    setWysylam(false)
    if (r?.ok) return setWidok("wypisano")
    setBlad({ pole: "zapis", tekst: r?.error || zapis.bledy.zapis })
  }

  const kopiuj = (tytul: string, tekst: string) => navigator.clipboard.writeText(tekst).then(() => setSkopiowane(tytul)).catch(() => {})
  const bladPola = (pole: Blad["pole"]) => blad?.pole === pole && <p role="alert" id={`blad-${pole}`} className="sz-blad">{blad.tekst}</p>
  const naglowek = widok === "lista" ? zapis.naLiscie : widok === "potwierdz" ? zapis.potwierdzTytul : widok === "wypis" ? zapis.wypisTytul : zapis.naglowek
  const zapisany = widok === "wyslane" || widok === "lista"

  return (
    <Sekcja id={KOTWICE.zapis} scena="ciemna" naglowek={naglowek} pelna className="sz-zapis">
      <div className="sz-siatka">
        <div className="sz-zapis-srodek" aria-live="polite">
          {/* Wyłącznik: bez pola e-mail. Linki z maili (potwierdzenie, wypis) działają zawsze. */}
          {widok === "formularz" && !zapisy && (
            <>
              {bladPola("zapis")}
              <Przycisk zapisy={false} miejsce="koniec" />
            </>
          )}

          {widok === "formularz" && zapisy && (
            <form noValidate onSubmit={wyslij} onFocus={start} className="sz-formularz">
              <label htmlFor="szp-email" className="sz-etykieta">{zapis.email}</label>
              <input id="szp-email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={blad?.pole === "email"} aria-describedby={blad?.pole === "email" ? "blad-email" : undefined} />
              {bladPola("email")}
              <fieldset className="sz-cel">
                <legend className="sz-etykieta">{zapis.cel} <span>{zapis.opcjonalne}</span></legend>
                <div>
                  {ZASTOSOWANIA.map((c) => (
                    <button key={c.id} type="button" aria-pressed={cel === c.id} onClick={() => setKlikniety(cel === c.id ? null : c.id)}>{c.nazwa}</button>
                  ))}
                </div>
              </fieldset>
              <label className="sz-zgoda">
                <input type="checkbox" checked={zgoda} onChange={(e) => setZgoda(e.target.checked)} aria-invalid={blad?.pole === "zgoda"} aria-describedby={blad?.pole === "zgoda" ? "blad-zgoda" : undefined} />
                <span>{ZGODA.tekst}</span>
              </label>
              {bladPola("zgoda")}
              <Turnstile action="szpulka-zapis" onToken={setToken} resetKey={reset} />
              <button type="submit" className="sz-przycisk" disabled={wysylam || (Boolean(TURNSTILE_SITE_KEY) && !token)}>{wysylam ? zapis.wysylam : PRZYCISK.zapis}</button>
              {bladPola("zapis")}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- przejście przez Link zostawiało czytelnika na górze polityki zamiast w sekcji 9 */}
              <p className="sz-drobny">Administratorem Twoich danych jest {SELLER.name}, {SELLER.address}, {SELLER.email}. Użyjemy ich, żeby pisać o testach i starcie {NAZWA.d}. Możesz wycofać zgodę, zażądać dostępu do danych lub ich usunięcia i złożyć skargę do Prezesa UODO. Szczegóły: <a href="/polityka-prywatnosci#9-lista-testow-szpulki">polityka prywatności, sekcja 9</a>.</p>
            </form>
          )}

          {widok === "wyslane" && <p className="sz-duzy">{zapis.wyslane}</p>}
          {widok === "wypisano" && <p className="sz-duzy">{zapis.wypisano}</p>}
          {widok === "potwierdz" && <><button type="button" className="sz-przycisk" disabled={wysylam} onClick={() => potwierdz()}>{zapis.potwierdz}</button>{bladPola("zapis")}</>}
          {widok === "wypis" && <><button type="button" className="sz-przycisk" disabled={wysylam} onClick={wypisz}>{zapis.wypisz}</button>{bladPola("zapis")}</>}

          {widok === "lista" && (
            <div className="sz-po-zapisie">
              <p className="sz-duzy">{zapis.polecenia}</p>
              <ol>
                {POLECENIA.map((p) => (
                  <li key={p.tytul}>
                    <h3>{p.tytul}</h3>
                    <p>{p.tekst}</p>
                    <button type="button" className="sz-link" onClick={() => kopiuj(p.tytul, p.tekst)}>{skopiowane === p.tytul ? zapis.skopiowane : zapis.kopiuj}</button>
                  </li>
                ))}
              </ol>
              <fieldset className="sz-cel">
                <legend className="sz-etykieta">{zapis.sprzet} <span>{zapis.opcjonalne}</span></legend>
                <div>
                  {SPRZET.map((h) => <button key={h.id} type="button" aria-pressed={sprzet === h.id} onClick={() => potwierdz(h.id)}>{h.nazwa}</button>)}
                </div>
              </fieldset>
              {sprzet && <p>{zapis.dzieki}</p>}
              {bladPola("zapis")}
            </div>
          )}
        </div>
      </div>

      {/* Pusta oś z białą kreską: ta sama co na początku strony. */}
      <div ref={os} className="sz-koniec" aria-hidden data-rusza={widac || undefined}>
        {zapisany ? (
          <span className="sz-poza sz-kciuk" style={{ backgroundImage: `url(${kciuk.src})` }} />
        ) : (
          <>
            <Image src={kulka} alt="" unoptimized className="sz-kula" />
            <Image src={powitanie} alt="" unoptimized className="sz-poza sz-powitanie" />
          </>
        )}
        <span className="sz-koniec-kreska" />
        <span className="sz-tor" /><span className="sz-tor" /><span className="sz-tor" />
      </div>
    </Sekcja>
  )
}
