// Otwarty baner zgód nie może zasłaniać głównego przycisku strony, także na niskim ekranie telefonu i laptopa.
import { expect, test } from "@playwright/test"

const EKRANY = [[320, 568], [375, 667], [390, 664], [390, 844], [1280, 720], [1366, 650], [1366, 768], [1440, 789], [1440, 900]]
const STRONY = [
  ["/", "#start a[href='#rezerwacja']"],
  ["/montageframes", "#hero-cta a[role=button]"],
  ["/szpulka", "[data-sekcja=start] a.sz-przycisk"],
]
const baner = (page) => page.getByRole("dialog", { name: "Wiktoria Skopek: pliki cookies." })

for (const [width, height] of EKRANY) {
  test(`baner ${width}×${height}: główny przycisk widoczny i klikalny, oba przyciski banera równe`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    for (const [adres, cta] of STRONY) {
      await page.goto(adres)
      await expect(baner(page)).toBeVisible()
      const przycisk = page.locator(cta).first()
      if (adres === "/" && !(await przycisk.count())) continue // przy włączonym audycie w tym miejscu jest formularz
      const [p, b] = [await przycisk.boundingBox(), await baner(page).boundingBox()]
      expect(p.y, adres).toBeGreaterThanOrEqual(0)
      expect(p.y + p.height, `${adres}: przycisk nad banerem`).toBeLessThanOrEqual(b.y)
      expect(p.height, adres).toBeGreaterThanOrEqual(44)
      await przycisk.click({ trial: true, timeout: 3000 })
      const [tak, nie] = [await baner(page).getByRole("button", { name: "Akceptuję wszystkie" }).boundingBox(), await baner(page).getByRole("button", { name: "Odrzucam wszystkie" }).boundingBox()]
      expect([nie.y, nie.height], adres).toEqual([tak.y, tak.height])
      expect(nie.width, adres).toBeCloseTo(tak.width, 0)
      expect(tak.height, adres).toBeGreaterThanOrEqual(44)
      expect(tak.y + tak.height, `${adres}: przyciski banera w oknie`).toBeLessThanOrEqual(height)
    }
  })
}

// Teksty od Prawnika (25.12.2026). Na telefonie każde słowo ma być widoczne bez przewijania.
const NAGLOWEK = "Wiktoria Skopek: pliki cookies."
const KROTKI = `${NAGLOWEK} Za zgodą włączymy statystyki (Vercel i własne) i kalendarz Cal.com. Zgodę cofniesz w stopce.`
const KROTKI_SZPULKA = `${NAGLOWEK} Za zgodą włączymy statystyki (Vercel Analytics i własny dziennik zdarzeń w sklepie i na stronie Szpulki) i kalendarz (Cal.com). Zgodę cofniesz w stopce.`
const tresc = (page) => baner(page).locator("p").first()
const ukryte = (el) => el.scrollHeight - el.clientHeight

for (const [width, height] of [[375, 667], [390, 664], [390, 844]]) {
  test(`baner na telefonie ${width}×${height}: cały krótki tekst widać bez przewijania`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    for (const [adres, tekst] of [["/", KROTKI], ["/montageframes", KROTKI], ["/polityka-prywatnosci", KROTKI], ["/szpulka", KROTKI_SZPULKA]]) {
      await page.goto(adres)
      await expect(baner(page)).toBeVisible()
      const widoczny = (await tresc(page).innerText()).replace(/\u2060/g, "").replace(/\s+/g, " ").trim()
      if (adres === "/szpulka") expect(widoczny.startsWith(tekst), `${adres}: ${widoczny}`).toBe(true)
      else expect(widoczny, adres).toBe(tekst)
      expect(await tresc(page).evaluate(ukryte), `${adres}: nic nie ucięte`).toBeLessThanOrEqual(0)
      await expect(tresc(page)).not.toHaveAttribute("tabindex")
      await expect(tresc(page)).not.toHaveAttribute("data-dalej")
    }
  })
}

test("powiększona czcionka na niskim telefonie: tekst banera da się doczytać przez przewinięcie, linki i przyciski widać", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto("/montageframes")
  await expect(baner(page)).toBeVisible()
  await page.addStyleTag({ content: ".zgody-tekst { font-size: 22px !important; max-height: 4.05em !important; }" })
  await page.setViewportSize({ width: 320, height: 567 }) // zmiana okna uruchamia ponowny pomiar tekstu
  await expect(tresc(page)).toHaveAttribute("tabindex", "0")
  await expect(tresc(page)).toHaveAttribute("data-dalej", "true")
  await tresc(page).evaluate((el) => el.scrollTo(0, el.scrollHeight))
  await expect(tresc(page)).not.toHaveAttribute("data-dalej")
  const okno = await baner(page).boundingBox()
  for (const cel of [baner(page).getByRole("link", { name: "Polityka prywatności" }), baner(page).getByRole("button", { name: "Ustawienia", exact: true }), baner(page).getByRole("button", { name: "Odrzucam wszystkie" })]) {
    const r = await cel.boundingBox()
    expect(r.height).toBeGreaterThanOrEqual(44)
    expect(r.y >= okno.y && r.y + r.height <= okno.y + okno.height).toBe(true)
  }
})

for (const [width, height] of [[320, 568], [375, 667], [390, 664], [1440, 900]]) {
  test(`ustawienia cookies ${width}×${height}: przyciski widoczne od razu, opis „Statystyki” da się doczytać do końca`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto("/szpulka")
    await page.getByRole("button", { name: "Ustawienia", exact: true }).locator("visible=true").click()
    const okno = page.getByRole("dialog", { name: "Ustawienia cookies" })
    const przyciski = ["Zapisz wybór", "Odrzucam wszystkie", "Akceptuję wszystkie"].map((name) => okno.getByRole("button", { name }))
    const widoczne = async () => {
      await expect(okno.getByRole("heading", { name: "Ustawienia cookies" })).toBeInViewport({ ratio: 1 })
      for (const p of przyciski) {
        await expect(p).toBeInViewport({ ratio: 1 })
        await p.click({ trial: true })
      }
    }
    await widoczne()
    const [zapisz, nie, tak] = await Promise.all(przyciski.map((p) => p.boundingBox()))
    expect([nie.width, nie.height]).toEqual([tak.width, tak.height])
    for (const p of [zapisz, nie, tak]) expect(p.height).toBe(44) // jeden wiersz tekstu i pole dotyku 44 px
    // Koniec najdłuższego opisu i ostatnia kategoria: przewijają się opisy, przyciski stoją.
    const opis = okno.getByText(/^Vercel Analytics: .*Bez plików cookies\.$/)
    await opis.evaluate((el) => el.scrollIntoView({ block: "end" }))
    const dol = await opis.evaluate((el) => { const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()].at(-1).bottom })
    expect(dol).toBeLessThan(zapisz.y)
    await okno.getByRole("switch", { name: "Marketing" }).check()
    await expect(okno.getByRole("switch", { name: "Marketing" })).toBeInViewport({ ratio: 1 })
    await widoczne()
    expect(await okno.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  })
}
