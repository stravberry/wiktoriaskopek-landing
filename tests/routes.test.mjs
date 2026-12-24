// node --test: trasy po porządkach (27.11): polski w katalogu głównym, /pl/* → 301, usunięte podstrony → 301, /en zostaje.
import { test } from "node:test"
import assert from "node:assert/strict"
import { REMOVED_ROUTES, resolveRoute } from "../lib/routes.ts"

const r = (p) => resolveRoute(p)

test("polski w katalogu głównym: wewnętrzny rewrite na /pl", () => {
  assert.deepEqual(r("/"), { type: "rewrite", to: "/pl" })
  assert.deepEqual(r("/montageframes"), { type: "rewrite", to: "/pl/montageframes" })
  assert.deepEqual(r("/montageframes/poradnik/instalacja"), { type: "rewrite", to: "/pl/montageframes/poradnik/instalacja" })
  assert.deepEqual(r("/konsultacje"), { type: "rewrite", to: "/pl/konsultacje" })
  assert.deepEqual(r("/szpulka"), { type: "rewrite", to: "/pl/szpulka" })
})

test("stare /pl/* → 301 na adres bez /pl", () => {
  assert.deepEqual(r("/pl"), { type: "redirect", to: "/" })
  assert.deepEqual(r("/pl/"), { type: "redirect", to: "/" })
  assert.deepEqual(r("/pl/montageframes/proba"), { type: "redirect", to: "/montageframes/proba" })
  assert.deepEqual(r("/pl/polityka-prywatnosci"), { type: "redirect", to: "/polityka-prywatnosci" })
})

test("usunięte podstrony → 301 na najbliższą sensowną stronę (z /pl, /en i bez prefiksu)", () => {
  for (const p of ["/portfolio", "/pl/portfolio", "/blog", "/pl/blog/jakis-wpis", "/transmisje-live", "/old-mainpage", "/stara-strona", "/linki", "/podcasty", "/youtube", "/techno"])
    assert.deepEqual(r(p), { type: "redirect", to: "/" }, p)
  assert.deepEqual(r("/en/portfolio"), { type: "redirect", to: "/en" })
  assert.deepEqual(r("/pl/formaty-eksperckie"), { type: "redirect", to: "/konsultacje" })
  assert.deepEqual(r("/kursy-online"), { type: "redirect", to: "/montageframes" })
  assert.deepEqual(r("/proba"), { type: "redirect", to: "/montageframes/proba" })
  assert.deepEqual(r("/pl/proba"), { type: "redirect", to: "/montageframes/proba" })
})

test("/en, /api, /admin i pliki przechodzą bez zmian", () => {
  for (const p of ["/en", "/en/konsultacje", "/api/mf/checkout", "/admin", "/admin/crm", "/_next/static/x.js", "/llms.txt", "/mf/kotek/kotek-bieg.webp"])
    assert.deepEqual(r(p), { type: "next" }, p)
})

test("każda usunięta podstrona: bez prefiksu, z /pl i głębiej → jeden 301 prosto na cel", async () => {
  const { REMOVED_ROUTES } = await import("../lib/routes.ts")
  for (const [slug, target] of Object.entries(REMOVED_ROUTES)) {
    for (const p of [`/${slug}`, `/pl/${slug}`, `/${slug}/cos`, `/pl/${slug}/cos`]) assert.deepEqual(r(p), { type: "redirect", to: target }, p)
    assert.equal(resolveRoute(target).type, "rewrite", `cel ${target} jest stroną (nie kolejne przekierowanie)`)
  }
  assert.deepEqual(r("/pl/live"), { type: "redirect", to: "/" })
})

test("dawny adres produktu → 301 jednym skokiem na /montageframes, razem z podstronami", () => {
  for (const pre of ["", "/pl"]) {
    assert.deepEqual(r(`${pre}/montuj-bez-montazysty`), { type: "redirect", to: "/montageframes" })
    for (const sub of ["konto", "poradnik", "poradnik/instalacja", "proba", "regulamin", "dziekujemy"])
      assert.deepEqual(r(`${pre}/montuj-bez-montazysty/${sub}`), { type: "redirect", to: `/montageframes/${sub}` }, `${pre} ${sub}`)
  }
  assert.deepEqual(r("/pl/montageframes"), { type: "redirect", to: "/montageframes" })
  assert.deepEqual(r("/kursy"), { type: "redirect", to: "/montageframes" })
  // /en bez zmian: produkt jest tylko po polsku
  assert.deepEqual(r("/en/montuj-bez-montazysty"), { type: "next" })
})

test("żaden cel przekierowania nie zawiera /pl ani dawnego adresu", () => {
  for (const to of Object.values(REMOVED_ROUTES)) {
    assert.doesNotMatch(to, /^\/pl(\/|$)|montuj-bez-montazysty/)
    assert.equal(r(to).type, "rewrite", to) // cel jest stroną, nie kolejnym przekierowaniem
  }
})
