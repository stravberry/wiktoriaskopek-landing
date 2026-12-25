// Pusty plik w public/szpulka daje na stronie błąd 500 i ikonę zepsutego obrazka.
import { test } from "node:test"
import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"

const KATALOG = new URL("../public/szpulka/", import.meta.url)

test("filmy i okładki Szpulki to prawdziwe pliki, a każdy film ma okładkę", () => {
  const pliki = readdirSync(KATALOG, { recursive: true }).filter((p) => /\.(mp4|jpg|webp)$/.test(p))
  assert.ok(pliki.length > 0)
  const zle = pliki.filter((p) => {
    const b = readFileSync(new URL(p, KATALOG))
    if (p.endsWith(".webp")) return b.toString("latin1", 0, 4) !== "RIFF" || b.toString("latin1", 8, 12) !== "WEBP"
    return p.endsWith(".mp4") ? b.toString("latin1", 4, 8) !== "ftyp" : b[0] !== 0xff || b[1] !== 0xd8
  })
  assert.deepEqual(zle, [])
  assert.deepEqual(pliki.filter((p) => p.endsWith(".jpg") && !pliki.includes(p.replace(".jpg", ".webp"))), [])
  assert.deepEqual(pliki.filter((p) => p.endsWith(".mp4") && !pliki.includes(p.replace(".mp4", ".jpg"))), [])
})
