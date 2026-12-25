// Lista oczekujących na prawdziwym Postgresie z migracjami (nie produkcja). Pomijane bez MF_TEST_DATABASE_URL.
// Uruchamia migracje listy, więc puszczać osobno od mf-db.test.mjs (node --test --test-concurrency=1).
import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import postgres from "postgres"
import { linkWypisu, wypiszZListy, zapiszNaListe } from "../lib/mf/lista.ts"

const url = process.env.MF_TEST_DATABASE_URL
const skip = !url && "MF_TEST_DATABASE_URL not set"
const S = "s".repeat(40)
const plik = (n) => readFileSync(new URL(`../db/migrations/${n}`, import.meta.url), "utf8")
const KROK1 = plik("20261226000100_mf_lista_wypis.sql")
const KROK2 = plik("20261226000200_mf_lista_ponowny_zapis.sql")
const token = (id) => new URL(linkWypisu(id, S), "http://x").searchParams.get("t")
let db
const indeks = async () => (await db`select indexdef from pg_indexes where indexname = 'mf_waitlist_email_key'`)[0].indexdef
const staryZapis = (email) => db`insert into mf_waitlist (email, marketing_consent, consent_text, ip_hash) values (${email}, true, 't', 'ip') on conflict (lower(email)) do nothing`
const wiersze = () => db`select * from mf_waitlist order by id`

before(async () => {
  if (skip) return
  db = postgres(url, { max: 4, prepare: false, onnotice: () => {} })
  // Stan jak na produkcji przed krokiem 1: pełny indeks i brak kolumny.
  await db.unsafe(`truncate mf_waitlist; drop index if exists mf_waitlist_email_key; alter table mf_waitlist drop column if exists withdrawn_at;
    drop function if exists mf_lista_retencja(); create unique index mf_waitlist_email_key on mf_waitlist (lower(email));`)
})
after(async () => db && db.end())

test("krok 1, dwa razy: zapis ze starej i z nowej wersji strony działa, bez dubli", { skip }, async () => {
  await db.unsafe(KROK1); await db.unsafe(KROK1)
  await staryZapis("stary@x.pl"); await staryZapis("STARY@x.pl")
  assert.equal(await zapiszNaListe(db, "nowy@x.pl", "ip2"), "ok")
  assert.equal(await zapiszNaListe(db, "nowy@x.pl", "ip2"), "ok")
  assert.deepEqual((await wiersze()).map((w) => [w.email, w.withdrawn_at]), [["stary@x.pl", null], ["nowy@x.pl", null]])
  assert.doesNotMatch(await indeks(), /WHERE/)
})

test("cofnięcie: działa dla starego wpisu, drugie kliknięcie nie zmienia daty, dowód zgody zostaje, inni bez zmian", { skip }, async () => {
  const [w] = await wiersze()
  assert.equal(await wypiszZListy(db, token(w.id), S), true)
  const [po, inny] = await wiersze()
  assert.ok(po.withdrawn_at)
  assert.deepEqual({ ...po, withdrawn_at: null }, w)
  assert.equal(inny.withdrawn_at, null)
  assert.equal(await wypiszZListy(db, token(w.id), S), true)
  assert.deepEqual((await wiersze())[0], po)
  assert.equal(await wypiszZListy(db, token(999999), S), false)
  assert.equal(await wypiszZListy(db, token(inny.id).replace(/^\d+/, "999"), S), false)
  assert.equal((await wiersze())[1].withdrawn_at, null)
})

test("krok 2, dwa razy: ponowny zapis to nowy wiersz, stary dowód zostaje, stary link wypisuje też nowy zapis", { skip }, async () => {
  await db.unsafe(KROK2)
  const oid = async () => (await db`select 'mf_waitlist_email_key'::regclass::oid as o`)[0].o
  const o = await oid()
  await db.unsafe(KROK2)
  assert.equal(await oid(), o, "drugie uruchomienie nie buduje indeksu od nowa")
  assert.match(await indeks(), /WHERE \(withdrawn_at IS NULL\)/)
  const [stary] = await wiersze()
  await zapiszNaListe(db, "stary@x.pl", "ip3"); await zapiszNaListe(db, "stary@x.pl", "ip3")
  let w = (await wiersze()).filter((r) => r.email === "stary@x.pl")
  assert.equal(w.length, 2)
  assert.deepEqual(w[0], stary)
  assert.equal(w[1].withdrawn_at, null)
  // Wszystkie migracje listy jeszcze raz, z wycofanym i aktywnym wpisem tego samego adresu.
  await db.unsafe(KROK1); await db.unsafe(KROK2)
  assert.equal(await oid(), o)
  assert.equal(await wypiszZListy(db, token(stary.id), S), true)
  w = (await wiersze()).filter((r) => r.email === "stary@x.pl")
  assert.deepEqual(w[0], stary)
  assert.ok(w[1].withdrawn_at)
})

test("limit: szósty zapis z jednego IP w godzinę odrzucony", { skip }, async () => {
  for (let i = 0; i < 5; i++) assert.equal(await zapiszNaListe(db, `l${i}@x.pl`, "ip-limit"), "ok")
  assert.equal(await zapiszNaListe(db, "l5@x.pl", "ip-limit"), "limit")
})

test("czyszczenie: IP po 7 dniach, wpis po 24 miesiącach, wycofany po 5 latach; drugie uruchomienie nic nie zmienia", { skip }, async () => {
  await db`truncate mf_waitlist`
  const wpis = (email, wiek, cofniety = null) => db`insert into mf_waitlist (email, marketing_consent, consent_text, ip_hash, created_at, withdrawn_at)
    values (${email}, true, 't', 'ip', now() - ${wiek}::interval, now() - ${cofniety}::interval)`
  await wpis("6dni", "6 days 23 hours"); await wpis("8dni", "7 days 1 hour")
  await wpis("23m", "23 months"); await wpis("25m", "24 months 1 day")
  await wpis("wycofany-stary-zapis", "30 months", "1 month"); await wpis("wycofany-4l", "5 years 6 months", "4 years 11 months"); await wpis("wycofany-5l", "6 years", "5 years 1 day")
  await db`select mf_lista_retencja()`
  const po = await wiersze()
  assert.deepEqual(po.map((w) => [w.email, w.ip_hash]), [["6dni", "ip"], ["8dni", null], ["23m", null], ["wycofany-stary-zapis", null], ["wycofany-4l", null]])
  await db`select mf_lista_retencja()`
  assert.deepEqual(await wiersze(), po)
})

test("rola strony (mf_app): zapisuje i cofa zgodę, ale nie usuwa, nie zmienia adresu i nie uruchamia czyszczenia", { skip }, async () => {
  await db`truncate mf_waitlist`
  const jako = (f) => db.begin(async (t) => { await t`set local role mf_app`; return f(t) })
  await jako((t) => zapiszNaListe(t, "rola@x.pl", "ip9"))
  const [w] = await wiersze()
  assert.equal(await jako((t) => wypiszZListy(t, token(w.id), S)), true)
  assert.ok((await wiersze())[0].withdrawn_at)
  const zakaz = { code: "42501" }
  await assert.rejects(jako((t) => t`delete from mf_waitlist`), zakaz)
  await assert.rejects(jako((t) => t`update mf_waitlist set email = 'x'`), zakaz)
  await assert.rejects(jako((t) => t`select mf_lista_retencja()`), zakaz)
})

test("zadanie czyszczenia: z pg_cron jedno, także po drugim uruchomieniu", { skip }, async (t) => {
  if (!(await db`select 1 from pg_extension where extname = 'pg_cron'`).length) return t.skip("brak pg_cron w tej bazie")
  await db.unsafe(KROK1); await db.unsafe(KROK1)
  assert.deepEqual([...(await db`select schedule, command from cron.job where jobname = 'mf-lista-retencja'`)], [{ schedule: "27 3 * * *", command: "select public.mf_lista_retencja()" }])
})
