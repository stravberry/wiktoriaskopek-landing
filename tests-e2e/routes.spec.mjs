// Test tras (CI, 27.11): stare adresy → 301 → strona 200; nowe adresy bez /pl odpowiadają 200; query (UTM) przechodzi dalej.
import { test, expect } from "@playwright/test"

const REDIRECTS = {
  "/pl": "/",
  "/pl/montageframes": "/montageframes",
  "/pl/montageframes/regulamin": "/montageframes/regulamin",
  "/pl/polityka-prywatnosci": "/polityka-prywatnosci",
  "/pl/regulamin": "/regulamin",
  "/pl/odstapienie": "/odstapienie",
  "/pl/konsultacje": "/konsultacje",
  "/pl/portfolio": "/",
  "/pl/blog": "/",
  "/pl/transmisje-live": "/",
  "/pl/old-mainpage": "/",
  "/portfolio": "/",
  "/en/portfolio": "/en",
  "/pl/formaty-eksperckie": "/konsultacje",
  "/pl/kursy-online": "/montageframes",
  "/kursy": "/montageframes",
  "/montuj-bez-montazysty": "/montageframes",
  "/montuj-bez-montazysty/regulamin": "/montageframes/regulamin",
  "/pl/montuj-bez-montazysty": "/montageframes",
  "/pl/montuj-bez-montazysty/regulamin": "/montageframes/regulamin",
}
const OK = ["/", "/montageframes", "/montageframes/regulamin", "/polityka-prywatnosci", "/regulamin", "/odstapienie", "/konsultacje", "/szpulka", "/en", "/sitemap.xml", "/robots.txt", "/llms.txt"]

// Wszystkie usunięte podstrony w obu wariantach: jeden 301 prosto na stronę docelową (bez łańcucha), cel 200.
const REMOVED = ["blog", "portfolio", "linki", "podcasty", "youtube", "transmisje-live", "live", "techno", "stara-strona", "old-mainpage", "formaty-eksperckie", "kursy-online"]
const TARGET = { "formaty-eksperckie": "/konsultacje", "kursy-online": "/montageframes" }
for (const slug of REMOVED) for (const pre of ["", "/pl"]) REDIRECTS[`${pre}/${slug}`] = TARGET[slug] ?? "/"

for (const [from, to] of Object.entries(REDIRECTS)) {
  test(`301 ${from} → ${to}`, async ({ request }) => {
    const r = await request.get(from, { maxRedirects: 0 })
    expect(r.status()).toBe(301)
    expect(new URL(r.headers()["location"], "http://x").pathname).toBe(to)
    expect((await request.get(to)).status()).toBe(200)
  })
}

for (const path of OK) {
  test(`200 ${path}`, async ({ request }) => {
    expect((await request.get(path, { maxRedirects: 0 })).status()).toBe(200)
  })
}

test("UTM przechodzi przez 301 (/proba → próba)", async ({ request }) => {
  const r = await request.get("/proba?utm_source=ig&utm_campaign=bio", { maxRedirects: 0 })
  expect(r.status()).toBe(301)
  expect(r.headers()["location"]).toContain("/montageframes/proba?utm_source=ig&utm_campaign=bio")
})

test("nieznany adres: 404, bez przekierowania", async ({ request }) => {
  expect((await request.get("/nie-ma-takiej-strony", { maxRedirects: 0 })).status()).toBe(404)
})

test("dawny adres konta zachowuje parametry (linki z wysłanych maili)", async ({ request }) => {
  const r = await request.get("/montuj-bez-montazysty/konto?blad=link&utm_source=mail", { maxRedirects: 0 })
  expect(r.status()).toBe(301)
  expect(r.headers()["location"]).toContain("/montageframes/konto?blad=link&utm_source=mail")
})

test("polskie strony, sitemap i llms.txt nie linkują do /pl ani do dawnego adresu", async ({ request }) => {
  for (const path of ["/", "/konsultacje", "/montageframes", "/montageframes/regulamin", "/odstapienie", "/regulamin", "/polityka-prywatnosci", "/sitemap.xml", "/robots.txt", "/llms.txt"]) {
    const body = await (await request.get(path)).text()
    expect(body, path).not.toContain("montuj-bez-montazysty")
    expect(body, path).not.toMatch(/(?:href="|wiktoriaskopek\.pl)\/pl(?:["\/#?\s]|$)/m)
  }
})

test("Szpulka: 9 sekcji, noindex, tylko po polsku i poza mapą strony, menu i llms.txt", async ({ request }) => {
  const html = await (await request.get("/szpulka")).text()
  expect(html.match(/data-sekcja="/g)).toHaveLength(9)
  expect(html).toMatch(/<meta name="robots" content="noindex, nofollow"/)
  expect((await request.get("/en/szpulka", { maxRedirects: 0 })).status()).toBe(404)
  for (const path of ["/", "/en", "/montageframes", "/konsultacje", "/sitemap.xml", "/robots.txt", "/llms.txt"])
    expect((await (await request.get(path)).text()).toLowerCase(), path).not.toContain("szpulka")
})
