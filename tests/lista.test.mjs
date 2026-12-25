// Lista oczekujących w sklepie: podpis linku wypisu i teksty Prawnika (25.12.2026) w polityce.
import test from "node:test"
import assert from "node:assert/strict"
import { idZTokenu, linkWypisu } from "../lib/mf/lista.ts"
import { PRIVACY_SECTIONS } from "../lib/privacy-policy.ts"

const S = "s".repeat(40)

test("link wypisu: tylko z naszym podpisem i dla tego wiersza, bez adresu e-mail", () => {
  const t = new URL(linkWypisu(12, S), "http://x").searchParams.get("t")
  assert.equal(idZTokenu(t, S), "12")
  assert.equal(linkWypisu("12", S), linkWypisu(12, S))
  for (const zly of [t.replace("12.", "13."), t.slice(0, -1), `${t}a`, "12.", "12", "", null, undefined, ["x"], `012${t.slice(2)}`]) assert.equal(idZTokenu(zly, S), null, String(zly))
  assert.equal(idZTokenu(t, "x".repeat(40)), null)
})

test("polityka: lista oczekujących w celach, marketingu i okresach", () => {
  const s = (n) => PRIVACY_SECTIONS.find((x) => x.title.startsWith(`${n}.`)).items
  const po = (items, a, b) => assert.equal(items.findIndex((i) => i.startsWith(b)), items.findIndex((i) => i.startsWith(a)) + 1)
  po(s(2), "Darmowa próba MontageFrames:", "Lista oczekujących w sklepie MontageFrames")
  po(s(5), "Darmowa próba:", "Lista oczekujących w sklepie:")
  assert.match(s(2).at(-1), /przy zapisie na listę oczekujących w sklepie/)
  // Te okresy wykonuje mf_lista_retencja().
  for (const x of ["skrót IP usuwamy po 7 dniach", "najdłużej 24 miesiące od zapisu", "jeszcze 5 lat"]) assert.ok(s(5).some((i) => i.startsWith("Lista oczekujących") && i.includes(x)), x)
})
