// Sklep: dziennik zdarzeń z przeglądarki i źródło wejścia tylko po zgodzie na statystyki.
import assert from "node:assert/strict"
import { globSync, readFileSync } from "node:fs"
import test from "node:test"
import { BANNER_VERSION } from "../lib/mf/config.ts"
import { parseConsent } from "../lib/mf/consent.ts"
import { ATTR_KEYS, NO_SOURCE, onlyUtm, parseUtm } from "../lib/mf/core.ts"
import { purchaseProps, purchaseSource } from "../lib/mf/db.ts"
import { CLIENT_EVENTS } from "../lib/mf/events.ts"
import { cleanEventLog } from "../lib/mf/retention.ts"
import { PRIVACY_SECTIONS } from "../lib/privacy-policy.ts"

const plik = (p) => readFileSync(p, "utf8")
const punkt = (nr, start) => PRIVACY_SECTIONS.find((s) => s.title.startsWith(`${nr}. `)).items.find((i) => i.startsWith(start))

test("zgoda: liczy się tylko zapisany wybór z obecnej wersji banera", () => {
  const z = { id: "x", analytics: true, marketing: false, external: false, t: 1 }
  assert.equal(BANNER_VERSION, "baner-2026-12-25")
  assert.equal(parseConsent(JSON.stringify({ ...z, v: BANNER_VERSION })).analytics, true)
  assert.equal(parseConsent(JSON.stringify({ ...z, v: "baner-2026-11-26" })), null)
  for (const zle of [undefined, "", "null", "{", "1"]) assert.equal(parseConsent(zle), null)
})

test("serwer: zdarzenia, próba, kasa i audyt sprawdzają zgodę, zanim zapiszą zdarzenie albo źródło", () => {
  for (const p of ["mf/event", "mf/trial/start", "mf/checkout", "audyt", "szpulka/zapis"]) assert.match(plik(`app/api/${p}/route.ts`), /statsConsent\(request\)/, p)
})

test("lista testów Szpulki: źródło tylko po zgodzie, zapisujemy samo utm_ bez fbclid", () => {
  const u = parseUtm({ utm_source: "ig", utm_campaign: "bio", fbclid: "abc", inne: "x" })
  assert.equal(u.fbclid, "abc") // sklep go potrzebuje
  assert.deepEqual(onlyUtm(u), { utm_source: "ig", utm_campaign: "bio" })
  assert.match(plik("app/api/szpulka/zapis/route.ts"), /utm: statsConsent\(request\) \? parseUtm\(b\.utm\) : \{\}/)
  assert.match(plik("app/api/szpulka/_serwer.ts"), /const utm = onlyUtm\(d\.utm\)[\s\S]*db\.json\(utm\)/)
})

test("własny dziennik: strona wysyła tylko nazwy, które serwer przyjmuje; lista oczekujących zostaje poza nim", () => {
  const zrodla = globSync("components/**/*.tsx").map(plik).join("\n")
  const nazwy = [...zrodla.matchAll(/(?:logFunnel|zdarzenie)\("(\w+)"/g)].map((m) => m[1])
  assert.ok(nazwy.includes("buy_click") && nazwy.includes("szp_signup"))
  assert.deepEqual(nazwy.filter((n) => !CLIENT_EVENTS.includes(n)), [])
  // Polityka i baner nie opisują zdarzeń listy oczekujących w dzienniku, więc ani strona ich nie wysyła, ani serwer nie przyjmuje.
  assert.deepEqual(CLIENT_EVENTS.filter((n) => n.startsWith("waitlist")), [])
  assert.match(plik("app/api/mf/event/route.ts"), /CLIENT_EVENTS/)
})

test("zakup bez zgody nie dostaje źródła zapisanego przy próbie, a próba zostaje policzona", () => {
  const proba = { utm_source: "ig" }
  assert.ok(ATTR_KEYS.includes(NO_SOURCE)) // znacznik przechodzi ze Stripe do zamówienia
  assert.equal(purchaseProps({ product: "paczka", amount_total: 1, utm: purchaseSource({}, proba) }).utm_source, "ig")
  const bez = purchaseProps({ product: "paczka", amount_total: 1, utm: purchaseSource({ [NO_SOURCE]: "1", mf_trial_id: "p1" }, proba) })
  assert.deepEqual(bez, { offer: "paczka", amount: 1, trial_id: "p1" })
})

test("czyszczenie po 14 miesiącach: raz na dobę w zadaniu z bazy, nie przy ruchu na stronie; błąd nie zatrzymuje zadania", async () => {
  assert.doesNotMatch(plik("app/api/mf/event/route.ts"), /delete from|Math\.random/)
  const cron = plik("app/api/audyt/cron/route.ts")
  assert.ok(cron.indexOf("cronAllowed(request") < cron.indexOf("await cleanEventLog()") && cron.indexOf("await cleanEventLog()") < cron.indexOf("await processOne()"))
  const zepsuta = () => Promise.reject(new Error("brak bazy"))
  assert.equal(await cleanEventLog(new Date("2026-12-26T02:59:00Z"), zepsuta), null)
  const stary = console.error
  console.error = () => {}
  try {
    assert.deepEqual(await cleanEventLog(new Date("2026-12-26T03:00:00Z"), zepsuta), { blad: true })
  } finally {
    console.error = stary
  }
})

test("polityka: sklep w sekcjach 2–5 zgodnie z działaniem strony", () => {
  assert.match(punkt(2, "Dziennik zdarzeń sprzedaży po stronie serwera"), /Tylko po Twojej zgodzie na statystyki zapisujemy w nim też wejście na stronę sklepu.*braki w formularzu zamówienia.*przyszły \(lit\. a\)\. Na stronie Szpulki, tylko po Twojej zgodzie/)
  assert.ok(punkt(3, "Statystyki (po zgodzie)").endsWith("mf_utm (źródło wejścia) i mf_seen (znacznik, że wejście już policzono). Oba wpisy znikają po zamknięciu karty albo po wycofaniu zgody."))
  assert.ok(punkt(4, "Vercel Inc.").includes("Jeśli zgodzisz się na statystyki, Stripe dostaje z zamówieniem także źródło wejścia (utm_, fbclid)."))
  assert.ok(punkt(5, "Dziennik zdarzeń sprzedaży i źródło wejścia przy próbie: 14 miesięcy."))
  // Audyt i lista testów: źródło wejścia tylko po zgodzie na statystyki; przy liście testów bez fbclid.
  assert.match(punkt(8, "Jakie dane:"), /tylko po Twojej zgodzie na statystyki, źródło wejścia z adresu strony \(utm_ i fbclid\)/)
  assert.match(punkt(9, "Jakie dane:"), /tylko po Twojej zgodzie na statystyki, źródło wejścia z adresu strony \(utm_\)\.$/)
})
