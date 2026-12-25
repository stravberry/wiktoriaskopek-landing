// Szpulka, część D: sekcja 6 (style) i 7 (co jeszcze potrafi). Adresy, formularz i reszta strony są w innych częściach.
import { test, expect } from "@playwright/test"

const SZEROKOSCI = [320, 360, 390, 430, 768, 1280, 1440]

test.describe("sekcja stylów (6)", () => {
  test("12 stylów, pierwszy wybrany, strzałka zmienia wybór i ogłasza nazwę", async ({ page }) => {
    await page.goto("/szpulka")
    const sekcja = page.locator("#style")
    await expect(sekcja).toBeVisible()
    const przyciski = sekcja.locator(".sz-d-etykieta")
    await expect(przyciski).toHaveCount(12)
    await expect(przyciski.first()).toHaveAttribute("aria-pressed", "true")
    await sekcja.getByRole("button", { name: "Następny styl" }).first().click()
    await expect(przyciski.nth(1)).toHaveAttribute("aria-pressed", "true")
    await expect(sekcja.locator(".sz-d-live")).toContainText("Karaoke")
  })

  test("klawiatura: Tab do etykiety i Enter wybiera styl", async ({ page }) => {
    await page.goto("/szpulka")
    const etykieta = page.locator("#style .sz-d-etykieta").nth(4)
    await etykieta.focus()
    await page.keyboard.press("Enter")
    await expect(etykieta).toHaveAttribute("aria-pressed", "true")
  })

  test("ograniczony ruch: film nie startuje sam, jest przycisk Odtwórz", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" })
    const page = await ctx.newPage()
    await page.goto("/szpulka")
    const film = page.locator("#style .sz-film").first()
    await film.scrollIntoViewIfNeeded()
    await expect(film.locator(".sz-film-przycisk")).toHaveText("Odtwórz")
    await expect(film.locator("video")).not.toHaveAttribute("data-gra", "true")
    await ctx.close()
  })
})

test.describe("sekcja „co jeszcze potrafi” (7)", () => {
  test("siedem kafli i rozwijana lista funkcji", async ({ page }) => {
    await page.goto("/szpulka")
    const sekcja = page.locator("#reszta")
    await expect(sekcja.locator(".sz-d-kafel")).toHaveCount(7)
    const przycisk = sekcja.getByRole("button", { name: "Pokaż wszystkie funkcje" })
    await expect(przycisk).toHaveAttribute("aria-expanded", "false")
    await przycisk.click()
    await expect(przycisk).toHaveAttribute("aria-expanded", "true")
    await expect(sekcja.locator("#sz-d-lista li")).toHaveCount(5)
  })

  test("Czysty głos: przełącznik Przed / Po", async ({ page }) => {
    await page.goto("/szpulka")
    const sekcja = page.locator("#reszta")
    const film = sekcja.locator(".sz-d-glos video")
    await expect(film).toHaveJSProperty("muted", true)
    await sekcja.getByRole("button", { name: "Po", exact: true }).click()
    await expect(film).toHaveJSProperty("muted", false)
    await expect(sekcja.getByRole("button", { name: "Po", exact: true })).toHaveAttribute("aria-pressed", "true")
    await expect(sekcja.locator(".sz-d-glos video")).toHaveAttribute("aria-label", /po oczyszczeniu/)
  })
})

for (const szer of SZEROKOSCI) {
  test(`brak poziomego przewijania przy ${szer} px (sekcje 6 i 7)`, async ({ page }) => {
    await page.setViewportSize({ width: szer, height: 900 })
    await page.goto("/szpulka")
    for (const id of ["#style", "#reszta"]) {
      await page.locator(id).scrollIntoViewIfNeeded()
    }
    const szerokosc = await page.evaluate(() => ({ dok: document.documentElement.scrollWidth, okno: document.documentElement.clientWidth }))
    expect(szerokosc.dok).toBeLessThanOrEqual(szerokosc.okno)
  })
}

// Formularz jest tylko przy włączonych zapisach (SZPULKA_ZAPISY_ENABLED=true przy budowaniu). Wysyłkę udaje test, nic nie trafia do bazy.
test("wybór „YouTube” z sekcji 2 trafia do formularza i do wysyłki", async ({ page }) => {
  await page.goto("/szpulka")
  test.skip((await page.locator('#zapis input[type="email"]').count()) === 0, "zapisy wyłączone")
  let wyslane = null
  await page.route("**/api/szpulka/zapis", (r) => { wyslane = r.request().postDataJSON(); return r.fulfill({ json: { ok: true } }) })
  await page.getByRole("button", { name: "Odrzucam wszystkie" }).click()
  await page.locator("#co-zrobisz").getByRole("radio", { name: "YouTube" }).check()
  await expect(page.locator("#zapis").getByRole("button", { name: "YouTube" })).toHaveAttribute("aria-pressed", "true")
  await page.locator('#zapis input[type="email"]').fill("test@example.com")
  await page.locator('#zapis input[type="checkbox"]').check()
  await page.locator('#zapis button[type="submit"]').click()
  await expect.poll(() => wyslane?.cel).toBe("youtube")
})
