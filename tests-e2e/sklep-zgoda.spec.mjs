// Sklep MontageFrames: bez zgody na statystyki zero zdarzeń i zero wpisów w pamięci karty, a zakup, próba i audyt działają.
// Wszystkie API podstawione: żadnych płatności, maili ani zapisów w bazie.
import { expect, test } from "@playwright/test"

const ADRES = "/montageframes?utm_source=ig&utm_campaign=bio&fbclid=abc123"
const ZRODLO = { utm_source: "ig", utm_campaign: "bio", fbclid: "abc123" }
const baner = (page) => page.getByRole("dialog", { name: "Wiktoria Skopek: pliki cookies." })
const pamiec = (page) => page.evaluate(() => Object.fromEntries(Object.entries(sessionStorage).filter(([k]) => k.startsWith("mf_"))))
const kup = (page) => page.getByRole("button", { name: /Kupuję za/ }).first()
const odrzuc = (page) => page.getByRole("button", { name: "Odrzucam wszystkie" }).click()
const przyjmij = (page) => page.getByRole("button", { name: "Akceptuję wszystkie" }).click()

async function podstaw(page, { lista = false } = {}) {
  const w = { zdarzenia: [], kasa: [], proba: [], audyt: [], lista: [] }
  const lapie = (co, odp) => async (r) => { w[co].push(r.request().postDataJSON()); await r.fulfill(odp) }
  await page.route("**/api/consent", (r) => r.fulfill({ json: { ok: true } }))
  await page.route("**/api/mf/event", lapie("zdarzenia", { status: 204 }))
  await page.route("**/api/mf/checkout", (r) => r.request().method() === "GET" ? r.fulfill({ json: { waitlist: lista } }) : lapie("kasa", { json: { url: "/regulamin?kasa=1" } })(r))
  await page.route("**/api/mf/lista", lapie("lista", { json: { ok: true } }))
  await page.route("**/api/mf/trial/start", lapie("proba", { json: { ok: true } }))
  await page.route("**/api/audyt/profil?*", (r) => r.fulfill({ json: { status: "nieznany" } }))
  await page.route("**/api/audyt", lapie("audyt", { json: { ok: true } }))
  return w
}
async function kupuj(page) {
  await kup(page).click()
  const okno = page.locator("dialog.mf-sheet")
  await okno.getByRole("checkbox").nth(0).check()
  await okno.getByRole("checkbox").nth(1).check()
  await okno.locator("button[type=submit]").click()
  await page.waitForURL(/kasa=1/)
}

test("bez wyboru i po odmowie: brak mf_* w pamięci karty i brak zdarzeń; stare wpisy znikają", async ({ page }) => {
  const w = await podstaw(page)
  await page.goto(ADRES)
  await expect(baner(page)).toBeVisible()
  await kup(page).click()
  await page.keyboard.press("Escape")
  await page.evaluate(() => { sessionStorage.setItem("mf_utm", '{"utm_source":"stare"}'); sessionStorage.setItem("mf_seen", "1") })
  await page.reload()
  await expect(baner(page)).toBeVisible()
  expect(await pamiec(page)).toEqual({})
  await odrzuc(page)
  await expect(baner(page)).toBeHidden()
  await page.evaluate(() => {
    window.odczyty = 0
    const stare = window.matchMedia.bind(window)
    window.matchMedia = (q) => { if (q === "(max-width: 767px)") window.odczyty++; return stare(q) }
  })
  await kup(page).click()
  await page.waitForTimeout(600)
  expect(await page.evaluate(() => window.odczyty)).toBe(0)
  expect(await pamiec(page)).toEqual({})
  expect(w.zdarzenia).toEqual([])
})

test("zgoda działa na tej samej stronie bez przeładowania, wejście liczy się raz, a cofnięcie wszystko usuwa", async ({ page }) => {
  const w = await podstaw(page)
  await page.goto(ADRES)
  await page.evaluate(() => { window.tasama = true })
  await przyjmij(page)
  const reszta = { utm_source: "ig", utm_campaign: "bio", ref: "fbclid", device: "desktop" }
  await expect.poll(() => w.zdarzenia).toEqual([{ event: "landing_view", props: { ...reszta, placement: "montageframes" } }])
  expect(await page.evaluate(() => window.tasama)).toBe(true)
  const p = await pamiec(page)
  expect([JSON.parse(p.mf_utm), p.mf_seen]).toEqual([ZRODLO, "1"])
  await kup(page).click()
  await expect.poll(() => w.zdarzenia.map((z) => z.event)).toEqual(["landing_view", "buy_click"])
  await page.reload()
  await expect(kup(page)).toBeVisible()
  await page.waitForTimeout(600)
  expect(w.zdarzenia).toHaveLength(2)

  const przeladowana = page.waitForEvent("load")
  await page.evaluate(() => window.dispatchEvent(new Event("consent:open")))
  await odrzuc(page)
  expect(await pamiec(page)).toEqual({})
  await przeladowana
  await kup(page).click()
  await page.waitForTimeout(600)
  expect(await pamiec(page)).toEqual({})
  expect(w.zdarzenia).toHaveLength(2)
})

test("zgoda na poprzedni baner nie włącza dziennika ani źródła w sklepie", async ({ page, context, baseURL }) => {
  const stara = { id: "3f0b8f0e-5c1a-4c55-9a53-0d8a5a0c1f11", v: "baner-2026-11-26", analytics: true, marketing: true, external: true, t: Date.now() }
  await context.addCookies([{ name: "ws_consent", value: encodeURIComponent(JSON.stringify(stara)), url: baseURL }])
  const w = await podstaw(page)
  await page.goto(ADRES)
  await expect(baner(page)).toBeVisible()
  await kup(page).click()
  await page.waitForTimeout(600)
  expect(await pamiec(page)).toEqual({})
  expect(w.zdarzenia).toEqual([])
})

for (const zgoda of [false, true]) {
  const opis = zgoda ? "ze zgodą wysyła źródło" : "bez zgody działa, źródło puste"
  test(`zakup: ${opis}`, async ({ page }) => {
    const w = await podstaw(page)
    await page.goto(ADRES)
    await (zgoda ? przyjmij : odrzuc)(page)
    await kupuj(page)
    expect(w.kasa).toEqual([{ product: "paczka", terms: true, digital: true, serviceStart: false, marketing: false, utm: zgoda ? ZRODLO : {} }])
    if (!zgoda) expect(w.zdarzenia).toEqual([])
  })

  test(`lista oczekujących: zapis działa ${zgoda ? "ze zgodą, a jego zdarzenie idzie tylko do Vercel Analytics" : "bez zgody i bez zdarzeń"}`, async ({ page }) => {
    const w = await podstaw(page, { lista: true })
    await page.goto(ADRES)
    await (zgoda ? przyjmij : odrzuc)(page)
    const f = page.locator("form", { has: page.locator("#mf-lista-email") }).first()
    await expect(f.getByText("Administrator: Wiktoria Skopek.")).toBeVisible()
    await expect(f.getByRole("link", { name: "Polityka prywatności" })).toHaveAttribute("href", "/polityka-prywatnosci")
    await f.locator("#mf-lista-email").fill("test@example.com")
    await f.getByRole("checkbox").check()
    await f.getByRole("button", { name: "Dajcie znać, gdy ruszy" }).click()
    await expect(page.getByText("Zapisane. Napiszemy, gdy sprzedaż ruszy.")).toBeVisible()
    expect(w.lista).toEqual([{ email: "test@example.com", marketing: true }])
    await page.waitForTimeout(400)
    expect(w.zdarzenia.map((z) => z.event)).toEqual(zgoda ? ["landing_view"] : [])
    const vercel = await page.evaluate(() => (window.vaq ?? []).filter(([t]) => t === "event").map(([, e]) => e.name))
    expect(vercel.includes("waitlist_joined")).toBe(zgoda)
  })

  test(`darmowa próba: ${opis}`, async ({ page }) => {
    const w = await podstaw(page)
    const r = await page.goto(ADRES.replace("?", "/proba?"))
    test.skip(r.status() === 404, "próba wyłączona w tym środowisku")
    await (zgoda ? przyjmij : odrzuc)(page)
    await page.locator("#trial-email").fill("test@example.com")
    await page.getByRole("button", { name: "Wyślij mi link do próby" }).click()
    await expect(page.getByText("Sprawdź skrzynkę")).toBeVisible()
    expect(w.proba.map((b) => b.utm)).toEqual([zgoda ? ZRODLO : {}])
    if (!zgoda) expect([w.zdarzenia, await pamiec(page)]).toEqual([[], {}])
  })

  test(`audyt: ${opis}, a strona główna nie używa pamięci karty`, async ({ page }) => {
    const w = await podstaw(page)
    await page.goto(ADRES.replace("/montageframes", "/"))
    const start = page.getByRole("button", { name: "Zrób mi darmowy audyt" }).first()
    test.skip(!(await start.count()), "audyt wyłączony w tym środowisku")
    await (zgoda ? przyjmij : odrzuc)(page)
    await page.locator("input[name=instagram]").first().fill("twoja.firma")
    await page.locator("input[name=email]").first().fill("test@example.com")
    await start.click()
    for (const o of ["Firmowy", "Agencja", "0 zł"]) await page.getByText(o, { exact: true }).click()
    await page.getByRole("checkbox").first().check()
    await page.getByRole("button", { name: "Wyślij zgłoszenie" }).click()
    await expect(page.getByText("Sprawdź skrzynkę")).toBeVisible()
    expect(w.audyt.map((b) => b.utm)).toEqual([zgoda ? ZRODLO : {}])
    expect(await pamiec(page)).toEqual({})
  })
}

test("wypis z listy: pytanie z przyciskiem, zły link i wynik", async ({ page }) => {
  await page.goto("/lista/wypis?t=1.zly")
  await expect(page.getByRole("heading", { name: "Wypisać Cię z listy?" })).toBeVisible()
  await expect(page.locator("form[action='/api/mf/lista/wypis'] input[name=t]")).toHaveValue("1.zly")
  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/)
  for (const [adres, tytul] of [["/lista/wypis", "Ten link nie działa"], ["/lista/wypis?s=ok", "Wypisano z listy"], ["/lista/wypis?s=limit", "Za dużo prób naraz"], ["/lista/wypis?s=blad", "Nie udało się wypisać"]]) {
    await page.goto(adres)
    await expect(page.getByRole("heading", { name: tytul })).toBeVisible()
  }
})
