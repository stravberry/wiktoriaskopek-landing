// Zdarzenia ze strony Szpulki zapisujemy bez skrótu e-maila, także u zalogowanych.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { CLIENT_EVENTS, isAnonymousEvent } from "../lib/mf/events.ts"

test("skrót e-maila: nigdy przy zdarzeniach Szpulki, przy zdarzeniach sklepu bez zmian", () => {
  assert.deepEqual(CLIENT_EVENTS.filter(isAnonymousEvent), ["szp_cta", "szp_tab", "szp_demo", "szp_form_start", "szp_signup", "szp_faq"])
  assert.match(readFileSync("app/api/mf/event/route.ts", "utf8"), /isAnonymousEvent\(body\.event\) \? null : await currentBuyer\(\)/)
})
