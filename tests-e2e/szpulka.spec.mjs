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
    // Pliki przykładowe są nieme, więc strona nie obiecuje dźwięku. Z prawdziwym nagraniem: muted false.
    await expect(film).toHaveJSProperty("muted", true)
    await expect(sekcja.getByText("Dźwięk włącza się")).toHaveCount(0)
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

test.describe("baner cookies", () => {
  const baner = (page) => page.getByRole("dialog", { name: "Wiktoria Skopek: pliki cookies." })
  const wysokosc = async (page) => (await baner(page).boundingBox()).height

  test("telefon: na /szpulka niski, z celem zgody i odmową tak samo widoczną jak zgoda; gdzie indziej pełny", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 })
    await page.goto("/szpulka")
    await expect(baner(page)).toBeVisible()
    expect(await wysokosc(page)).toBeLessThanOrEqual(165)
    await expect(baner(page).getByText(/Za zgodą włączymy statystyki .* i kalendarz \(Cal\.com\)\. Zgodę cofniesz w stopce\./)).toBeVisible()
    await expect(baner(page).getByText(/Niezbędne pliki zapewniają/)).toBeHidden()
    const [tak, nie] = [await baner(page).getByRole("button", { name: "Akceptuję wszystkie" }).boundingBox(), await baner(page).getByRole("button", { name: "Odrzucam wszystkie" }).boundingBox()]
    expect(nie.width).toBeCloseTo(tak.width, 0)
    expect(nie.height).toBe(tak.height)
    expect(nie.height).toBeGreaterThanOrEqual(44)
    await page.goto("/polityka-prywatnosci")
    await expect(baner(page).getByText(/Niezbędne pliki zapewniają/)).toBeVisible()
  })

  test("komputer: na /szpulka pełny tekst", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto("/szpulka")
    await expect(baner(page).getByText(/Niezbędne pliki zapewniają/)).toBeVisible()
    await expect(baner(page).getByText(/Zgodę cofniesz w stopce/)).toBeHidden()
  })
})

test("przyklejony przycisk nie zasłania przycisków filmu, a bez zapisów znika od „Jak działa” w dół", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/szpulka")
  const zapisy = (await page.locator('#zapis input[type="email"]').count()) > 0
  await page.getByRole("button", { name: "Odrzucam wszystkie" }).click()
  const wynik = await page.evaluate(async () => {
    const klatka = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))
    const pasek = document.querySelector(".sz-pasek"), kroki = document.getElementById("jak-dziala")
    const w = { nadKrokami: 0, odKrokow: 0, zaslonil: 0 }
    for (let y = 0; y < document.documentElement.scrollHeight; y += 40) {
      window.scrollTo({ top: y, behavior: "instant" })
      await klatka()
      if (pasek.dataset.widoczny !== "true") continue
      const p = pasek.getBoundingClientRect()
      if (kroki.getBoundingClientRect().top < innerHeight) w.odKrokow++
      else w.nadKrokami++
      for (const b of document.querySelectorAll(".sz-film-przycisk")) {
        const r = b.getBoundingClientRect()
        if (r.height && r.bottom > p.top + 10 && r.top < p.bottom) w.zaslonil++
      }
    }
    return w
  })
  expect(wynik.zaslonil).toBe(0)
  expect(wynik.nadKrokami).toBeGreaterThan(0)
  if (zapisy) expect(wynik.odKrokow).toBeGreaterThan(0)
  else expect(wynik.odKrokow).toBe(0)
})

test("sekcja 3: nagłówek, film i podpis stoją razem, a przewijanie zmienia kroki po kolei", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/szpulka")
  await page.getByRole("button", { name: "Odrzucam wszystkie" }).click()
  const kroki = page.locator("#jak-dziala .sz-krok")
  const gora = await page.locator(".sz-kroki").evaluate((el) => el.getBoundingClientRect().top + scrollY)
  for (const [i, ile] of [[0, -95], [1, 225], [2, 545]]) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), gora + ile)
    await expect(kroki.nth(i)).toHaveAttribute("aria-current", "step")
    await expect(page.locator("#jak-dziala-naglowek")).toBeInViewport({ ratio: 1 })
    for (const co of [".sz-film", ".sz-podpis"]) await expect(page.locator(`#jak-dziala ${co}`).nth(i)).toBeInViewport({ ratio: 1 })
  }
})

for (const [szer, tekst] of [[390, /^Przesuń palcem albo/], [1440, /^Użyj strzałek albo/]]) {
  test(`podpowiedź do stylów pasuje do urządzenia przy ${szer} px`, async ({ page }) => {
    await page.setViewportSize({ width: szer, height: 900 })
    await page.goto("/szpulka")
    await expect(page.locator(".sz-d-podpowiedz span:visible")).toHaveText([tekst])
  })
}
