// Szpulka, część A: pierwszy ekran.
import { test, expect } from "@playwright/test"

const stan = (page) => page.evaluate(() => {
  const v = document.querySelector(".sz-start-film video")
  return { t: v.currentTime, stoi: v.paused, plik: v.currentSrc.split("/").pop() }
})
const przewin = (page, s) => page.evaluate((s) => { document.querySelector(".sz-start-film video").currentTime = s }, s)
const przycisk = (page) => page.locator(".sz-start-film .sz-film-przycisk")
const GRA = /^Zatrzymaj film/, STOI = /^Odtwórz film/

for (const [szer, wys] of [[1440, 900], [1280, 800], [390, 844], [390, 664]]) {
  test(`${szer}×${wys}: hasło, przycisk i film widać bez przewijania`, async ({ page }) => {
    await page.setViewportSize({ width: szer, height: wys })
    await page.goto("/szpulka")
    for (const co of [".sz-start h1", ".sz-start .sz-przycisk"]) await expect(page.locator(co)).toBeInViewport({ ratio: 1 })
    await expect(page.locator(".sz-start-film")).toBeInViewport({ ratio: 0.6 })
  })
}

for (const szer of [320, 360, 390, 430, 768, 1024, 1280, 1440]) {
  test(`pierwszy ekran nie wychodzi na boki przy ${szer} px`, async ({ page }) => {
    await page.setViewportSize({ width: szer, height: 900 })
    await page.goto("/szpulka")
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
  })
}

test("film da się zatrzymać i wznowić w tym samym miejscu", async ({ page }) => {
  await page.goto("/szpulka")
  await expect(przycisk(page)).toHaveAccessibleName(GRA)
  await przewin(page, 2.4)
  await przycisk(page).click()
  await expect(przycisk(page)).toHaveAccessibleName(STOI)
  const a = await stan(page)
  expect(a.stoi).toBe(true)
  await page.waitForTimeout(600)
  expect((await stan(page)).t).toBe(a.t)
  await przycisk(page).click()
  await expect.poll(async () => (await stan(page)).t).toBeGreaterThan(a.t)
})

test("po dwóch obejrzeniach staje i można puścić go od nowa", async ({ page }) => {
  await page.goto("/szpulka")
  // Pierwszy koniec: film sam wraca na początek i gra dalej.
  await expect(przycisk(page)).toHaveAccessibleName(GRA)
  await przewin(page, 13.4)
  await expect.poll(async () => (await stan(page)).t).toBeLessThan(5)
  await expect(przycisk(page)).toHaveAccessibleName(GRA)
  // Drugi koniec: staje na ostatniej klatce, czyli na gotowym filmie.
  await przewin(page, 13.4)
  await expect(przycisk(page)).toHaveAccessibleName(STOI)
  const koniec = await stan(page)
  expect(koniec.stoi).toBe(true)
  expect(koniec.t).toBeGreaterThan(13.4)
  // Kliknięcie puszcza go od początku.
  await przycisk(page).click()
  await expect(przycisk(page)).toHaveAccessibleName(GRA)
  expect((await stan(page)).t).toBeLessThan(5)
})

test("telefon dostaje mniejszy film, a poza ekranem film staje", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/szpulka")
  await expect.poll(async () => (await stan(page)).plik).toBe("pokaz-tel.mp4")
  await expect(przycisk(page)).toHaveAccessibleName(GRA)
  await page.locator("footer").last().scrollIntoViewIfNeeded()
  await expect.poll(async () => (await stan(page)).stoi).toBe(true)
})

test("„Ogranicz ruch”: film stoi na plakacie, dopóki ktoś go nie włączy", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" })
  const page = await ctx.newPage()
  await page.goto("/szpulka")
  await expect(przycisk(page)).toHaveAccessibleName(STOI)
  await page.waitForTimeout(800)
  expect(await stan(page)).toMatchObject({ t: 0, stoi: true })
  await expect(page.locator(".sz-start-film img")).toBeVisible()
  await ctx.close()
})
