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

  test("Czysty głos: bez prawdziwych nagrań nie ma przełącznika Przed / Po ani obietnicy dźwięku", async ({ page }) => {
    await page.goto("/szpulka")
    const kafel = page.locator("#reszta .sz-d-kafel", { has: page.getByRole("heading", { name: "Czysty głos" }) })
    await expect(kafel.locator("video")).toHaveJSProperty("muted", true)
    for (const name of ["Przed", "Po"]) await expect(kafel.getByRole("button", { name, exact: true })).toHaveCount(0)
    await expect(kafel).not.toContainText(/przed|dźwięk włącza/i)
  })

  for (const szer of [390, 1440]) {
    test(`podpisy kafli przy ${szer} px mają własny pas: film kończy się nad nim, tekst się mieści i nie dotyka przycisku`, async ({ page }) => {
      await page.setViewportSize({ width: szer, height: 900 })
      await page.goto("/szpulka")
      const zle = await page.locator("#reszta .sz-d-kafel").evaluateAll((kafle) => kafle.flatMap((k) => {
        const r = (el) => el.getBoundingClientRect(), pas = r(k.querySelector(".sz-d-kafel-opis")), nazwa = k.querySelector("h3").textContent, bledy = []
        for (const el of k.querySelectorAll(".sz-film img, .sz-film video, kbd")) if (r(el).height && r(el).bottom > pas.top + 0.5) bledy.push(`${nazwa}: obraz pod podpisem`)
        const b = k.querySelector(".sz-film-przycisk")
        for (const el of k.querySelectorAll(".sz-d-kafel-opis h3, .sz-d-kafel-opis p")) {
          const zakres = document.createRange(); zakres.selectNodeContents(el); const t = zakres.getBoundingClientRect()
          if (t.top < pas.top || t.bottom > pas.bottom) bledy.push(`${nazwa}: tekst poza pasem`)
          if (b && t.right + 6 > r(b).left) bledy.push(`${nazwa}: tekst pod przyciskiem`)
        }
        if (b && (r(b).height < 44 || r(b).width < 44 || r(b).top < pas.top || r(b).bottom > pas.bottom)) bledy.push(`${nazwa}: przycisk poza pasem`)
        return bledy
      }))
      expect(zle).toEqual([])
    })
  }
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

for (const zgoda of [false, true]) {
  test(`zapis na testy ${zgoda ? "ze zgodą na statystyki wysyła samo utm_, bez fbclid" : "bez zgody na statystyki działa i nie wysyła źródła wejścia"}`, async ({ page }) => {
    // Źródło ze sklepu w pamięci karty nie może tu trafić.
    await page.addInitScript(() => sessionStorage.setItem("mf_utm", '{"utm_source":"sklep","fbclid":"zesklepu"}'))
    await page.goto("/szpulka?utm_source=ig&utm_campaign=bio&fbclid=abc123")
    test.skip((await page.locator('#zapis input[type="email"]').count()) === 0, "zapisy wyłączone")
    const wyslane = []
    await page.route("**/api/consent", (r) => r.fulfill({ json: { ok: true } }))
    await page.route("**/api/mf/event", (r) => r.fulfill({ status: 204 }))
    await page.route("**/api/szpulka/zapis", (r) => { wyslane.push(r.request().postDataJSON()); return r.fulfill({ json: { ok: true } }) })
    await page.getByRole("button", { name: zgoda ? "Akceptuję wszystkie" : "Odrzucam wszystkie" }).click()
    await page.locator('#zapis input[type="email"]').fill("test@example.com")
    await page.locator('#zapis input[type="checkbox"]').check()
    await page.locator('#zapis button[type="submit"]').click()
    await expect(page.locator('#zapis input[type="email"]')).toBeHidden()
    expect(wyslane.map((w) => w.utm)).toEqual([zgoda ? { utm_source: "ig", utm_campaign: "bio" } : {}])
  })
}

test.describe("baner cookies", () => {
  const baner = (page) => page.getByRole("dialog", { name: "Wiktoria Skopek: pliki cookies." })
  const wysokosc = async (page) => (await baner(page).boundingBox()).height

  test("telefon: na /szpulka niski, z celem zgody i odmową tak samo widoczną jak zgoda; gdzie indziej jeszcze krótszy", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 })
    await page.goto("/szpulka")
    await expect(baner(page)).toBeVisible()
    expect(await wysokosc(page)).toBeLessThanOrEqual(165)
    await expect(baner(page).getByText("Za zgodą włączymy statystyki (Vercel Analytics i własny dziennik zdarzeń w sklepie i na stronie Szpulki) i kalendarz (Cal.com). Zgodę cofniesz w stopce.")).toBeVisible()
    await expect(baner(page).getByText(/Niezbędne pliki zapewniają/)).toBeHidden()
    const [tak, nie] = [await baner(page).getByRole("button", { name: "Akceptuję wszystkie" }).boundingBox(), await baner(page).getByRole("button", { name: "Odrzucam wszystkie" }).boundingBox()]
    expect(nie.width).toBeCloseTo(tak.width, 0)
    expect(nie.height).toBe(tak.height)
    expect(nie.height).toBeGreaterThanOrEqual(44)
    await page.goto("/polityka-prywatnosci")
    await expect(baner(page).getByText("Za zgodą włączymy statystyki (Vercel i własne) i kalendarz Cal.com. Zgodę cofniesz w stopce.")).toBeVisible()
    await expect(baner(page).getByText(/Niezbędne pliki zapewniają/)).toBeHidden()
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

test.describe("przycisk filmu pod obrazem (sekcje 2, 3 i 5)", () => {
  for (const [szer, wys] of [[320, 700], [390, 844], [768, 1024], [1440, 900]]) {
    test(`${szer} px: podpis z lewej, przycisk z prawej, 44 px, 8 px pod filmem`, async ({ page }) => {
      await page.setViewportSize({ width: szer, height: wys })
      await page.goto("/szpulka")
      await page.locator("#co-zrobisz").getByRole("radio", { name: "YouTube" }).check()
      await page.mouse.move(0, 0) // kursor nad inną kartą przełącza grający film, a z nim przycisk
      const wiersze = page.locator(".sz-film-wiersz")
      await expect(wiersze).toHaveCount(5)
      for (const w of await wiersze.all()) {
        await w.scrollIntoViewIfNeeded()
        const [film, podpis, przycisk] = await w.evaluate((el) => [el.previousElementSibling, el.querySelector(".sz-podpis"), el.querySelector(".sz-film-przycisk")].map((x) => x.getBoundingClientRect().toJSON()))
        expect(przycisk.top - film.bottom).toBeGreaterThanOrEqual(7.5)
        expect(przycisk.top - film.bottom).toBeLessThanOrEqual(8.5)
        expect(przycisk.height).toBeGreaterThanOrEqual(44)
        expect(podpis.right).toBeLessThanOrEqual(przycisk.left)
        expect(przycisk.right).toBeLessThanOrEqual(szer)
      }
    })
  }

  test("telefon, sekcja 3: tytuł nad filmem, 12 px do filmu, 56-64 px do następnego kroku", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto("/szpulka")
    const kroki = await page.locator("#jak-dziala li").evaluateAll((li) => li.map((el) => {
      const r = (s) => el.querySelector(s).getBoundingClientRect(), k = el.querySelector(".sz-krok"), styl = getComputedStyle(k)
      return { gora: r(".sz-krok").top + parseFloat(styl.paddingTop), tytulDol: r(".sz-krok").bottom - parseFloat(styl.paddingBottom), pole: r(".sz-krok").height, film: r(".sz-film").top, dol: r(".sz-film-wiersz").bottom }
    }))
    expect(kroki).toHaveLength(3)
    kroki.forEach((k, i) => {
      expect(k.film - k.tytulDol).toBeCloseTo(12, 0)
      expect(k.pole).toBeGreaterThanOrEqual(44)
      if (i) { expect(k.gora - kroki[i - 1].dol).toBeGreaterThanOrEqual(56); expect(k.gora - kroki[i - 1].dol).toBeLessThanOrEqual(64) }
    })
  })
})

// Zdarzenia z /szpulka idą na serwer tylko po zgodzie na statystyki. Test przechwytuje żądania, nic nie trafia do bazy.
test.describe("zgoda na statystyki i zdarzenia", () => {
  async function podsluch(page) {
    const zdarzenia = []
    await page.route("**/api/consent", (r) => r.fulfill({ json: { ok: true } }))
    await page.route("**/api/mf/event", (r) => { zdarzenia.push(r.request().postDataJSON()); return r.fulfill({ status: 204 }) })
    return zdarzenia
  }
  // Zakładka, film, pytanie i główny przycisk: wszystko, co na stronie wysyła zdarzenia bez zapisów.
  async function klikaj(page) {
    await page.locator("#co-zrobisz").getByRole("radio", { name: "Wakacje" }).check()
    await page.locator("#kontrola input[type=radio]").nth(2).check({ force: true })
    await page.locator("#pytania summary").nth(1).click()
    await page.locator(".sz-start-film .sz-film-przycisk").click()
    await page.locator(".sz-start-film .sz-film-przycisk").click()
    await page.locator("[data-sekcja=start] a.sz-przycisk").click()
    await page.waitForTimeout(600)
  }

  test("bez decyzji i po odmowie: zero żądań, także bez odczytu typu urządzenia", async ({ page }) => {
    const zdarzenia = await podsluch(page)
    await page.goto("/szpulka")
    await klikaj(page)
    expect(zdarzenia).toEqual([])
    await page.getByRole("button", { name: "Odrzucam wszystkie" }).click()
    // Otwarcie pytania nie robi nic poza zdarzeniem, więc każdy odczyt szerokości ekranu pochodziłby z niego.
    // Najpierw przewijamy: filmy mijane po drodze też czytają szerokość, żeby wybrać plik.
    await page.locator("#pytania summary").nth(2).scrollIntoViewIfNeeded()
    await page.waitForTimeout(1500)
    await page.evaluate(() => {
      window.odczyty = 0
      const stare = window.matchMedia.bind(window)
      window.matchMedia = (q) => { if (q === "(max-width: 767px)") window.odczyty++; return stare(q) }
    })
    await page.locator("#pytania summary").nth(2).click()
    await page.waitForTimeout(400)
    expect(await page.evaluate(() => window.odczyty)).toBe(0)
    expect(zdarzenia).toEqual([])
    await page.reload()
    await page.waitForTimeout(400)
    expect(zdarzenia).toEqual([])
  })

  test("zgoda: zdarzenie wysłane, bez zaległych sprzed zgody; po cofnięciu znów zero", async ({ page }) => {
    const zdarzenia = await podsluch(page)
    await page.goto("/szpulka")
    await page.locator("#co-zrobisz").getByRole("radio", { name: "Wakacje" }).check()
    await page.getByRole("button", { name: "Akceptuję wszystkie" }).click()
    await page.waitForTimeout(400)
    expect(zdarzenia).toEqual([])
    await page.locator("#co-zrobisz").getByRole("radio", { name: "YouTube" }).check()
    await expect.poll(() => zdarzenia).toEqual([{ event: "szp_tab", props: { device: "desktop", placement: "youtube" } }])

    await page.getByRole("button", { name: "Ustawienia cookies" }).click()
    const statystyki = page.getByRole("switch", { name: "Statystyki" })
    await expect(statystyki).toBeChecked()
    const przeladowanie = page.waitForEvent("load")
    await statystyki.uncheck()
    await page.getByRole("button", { name: "Zapisz wybór" }).click()
    await przeladowanie
    zdarzenia.length = 0
    await klikaj(page)
    expect(zdarzenia).toEqual([])
  })

  test("zgoda ze starą wersją banera nie działa: baner wraca, zero zdarzeń, dopiero nowa zgoda wysyła", async ({ page, context, baseURL }) => {
    const stara = { id: "3f0b8f0e-5c1a-4c55-9a53-0d8a5a0c1f11", v: "baner-2026-11-26", analytics: true, marketing: true, external: true, t: Date.now() }
    await context.addCookies([{ name: "ws_consent", value: encodeURIComponent(JSON.stringify(stara)), url: baseURL }])
    const zdarzenia = await podsluch(page)
    await page.goto("/szpulka")
    await expect(page.getByRole("dialog", { name: "Wiktoria Skopek: pliki cookies." })).toBeVisible()
    await klikaj(page)
    expect(zdarzenia).toEqual([])
    await page.getByRole("button", { name: "Ustawienia", exact: true }).click()
    await expect(page.getByRole("switch", { name: "Statystyki" })).not.toBeChecked()
    await expect(page.getByText(/Nasz własny dziennik w sklepie MontageFrames i na stronie Szpulki zapisuje kliknięcia .* Do zapisu na testy Szpulki dopisujemy tylko utm_\. .* Bez plików cookies\./)).toBeVisible()
    await page.getByRole("switch", { name: "Statystyki" }).check()
    await page.getByRole("button", { name: "Zapisz wybór" }).click()
    await page.locator("#co-zrobisz").getByRole("radio", { name: "YouTube" }).check()
    await expect.poll(() => zdarzenia).toEqual([{ event: "szp_tab", props: { device: "desktop", placement: "youtube" } }])
  })

  test("zapis na testy działa bez zgody na statystyki i nie wysyła zdarzeń", async ({ page }) => {
    const zdarzenia = await podsluch(page)
    await page.goto("/szpulka")
    test.skip((await page.locator('#zapis input[type="email"]').count()) === 0, "zapisy wyłączone")
    let wyslane = 0
    await page.route("**/api/szpulka/zapis", (r) => { wyslane++; return r.fulfill({ json: { ok: true } }) })
    await page.getByRole("button", { name: "Odrzucam wszystkie" }).click()
    await page.locator('#zapis input[type="email"]').fill("test@example.com")
    await page.locator('#zapis input[type="checkbox"]').check()
    await page.locator('#zapis button[type="submit"]').click()
    await expect.poll(() => wyslane).toBe(1)
    await expect(page.locator('#zapis input[type="email"]')).toHaveCount(0)
    expect(zdarzenia).toEqual([])
  })

  test("link „polityka prywatności, sekcja 9” otwiera sekcję 9", async ({ page }) => {
    await page.goto("/szpulka")
    test.skip((await page.locator('#zapis input[type="email"]').count()) === 0, "zapisy wyłączone")
    await page.getByRole("button", { name: "Odrzucam wszystkie" }).click()
    await page.getByRole("link", { name: "polityka prywatności, sekcja 9" }).click()
    await expect(page).toHaveURL(/\/polityka-prywatnosci#9-lista-testow-szpulki$/)
    await expect(page.getByRole("heading", { name: "9. Lista testów Szpulki" })).toBeInViewport()
  })
})
