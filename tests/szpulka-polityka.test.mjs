// Polityka prywatności dla /szpulka: jedna wersja w obu miejscach, a link z formularza trafia w istniejącą sekcję.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { POLICY_VERSION } from "../lib/mf/config.ts"
import { PRIVACY_SECTIONS, PRIVACY_UPDATED } from "../lib/privacy-policy.ts"

test("wersja polityki ma format polityka-RRRR-MM-DD-N i jest ta sama w dzienniku zgód i na stronie", () => {
  assert.match(POLICY_VERSION, /^polityka-\d{4}-\d{2}-\d{2}-\d+$/)
  assert.ok(PRIVACY_UPDATED.includes(`wersja ${POLICY_VERSION}:`))
})

test("sekcja 9 zaczyna od tego, że bez formularza nie zbieramy danych, a sekcja 2 mówi o zgodzie na zdarzenia", () => {
  const sekcja = (nr) => PRIVACY_SECTIONS.find((s) => s.title.startsWith(`${nr}. `))
  assert.match(sekcja(9).items[0], /^Ta sekcja dotyczy osób, które zapiszą się na testy Szpulki\. Dopóki formularz/)
  assert.ok(sekcja(2).items.some((i) => i.startsWith("Dziennik zdarzeń sprzedaży") && i.includes("Na stronie Szpulki, tylko po Twojej zgodzie na statystyki")))
})

test("formularz zapisu linkuje do kotwicy sekcji 9", () => {
  assert.match(readFileSync("components/szpulka/zapis/zapis.tsx", "utf8"), /href="\/polityka-prywatnosci#9-lista-testow-szpulki"/)
})
