// Lista oczekujących w sklepie (mf_waitlist): zapis i cofnięcie zgody. Czyszczenie: mf_lista_retencja() w bazie, raz dziennie.
import { createHmac, timingSafeEqual } from "node:crypto"
import type postgres from "postgres"
import { MF_TEXT } from "./config.ts"

/** Limit w bazie: 5 zapisów na godzinę z jednego IP. */
export async function zapiszNaListe(db: postgres.Sql, email: string, ip: string): Promise<"ok" | "limit"> {
  const [{ n }] = await db`select count(*)::int as n from mf_waitlist where ip_hash = ${ip} and created_at > now() - interval '1 hour'`
  if (n >= 5) return "limit"
  // Po cofnięciu zgody powstaje nowy wiersz: starego dowodu nie nadpisujemy.
  await db`insert into mf_waitlist (email, marketing_consent, consent_text, ip_hash) values (${email}, true, ${MF_TEXT.marketing}, ${ip}) on conflict do nothing`
  return "ok"
}

const podpis = (id: string, secret: string) => createHmac("sha256", secret).update(`mf-lista-wypis:${id}`).digest()

/** Ścieżka z linkiem wypisu dla wiersza listy. Podpisany numer wiersza, bez adresu e-mail w linku. */
export const linkWypisu = (id: string | number, secret: string) => `/lista/wypis?t=${id}.${podpis(String(id), secret).toString("base64url")}`

export function idZTokenu(token: unknown, secret: string): string | null {
  const m = typeof token === "string" ? /^(\d{1,18})\.([A-Za-z0-9_-]{43})$/.exec(token) : null
  return m && timingSafeEqual(Buffer.from(m[2], "base64url"), podpis(m[1], secret)) ? m[1] : null
}

/** Cofa zgodę dla adresu z linku, także gdy ktoś zapisał się ponownie. Drugie kliknięcie nie zmienia daty. */
export async function wypiszZListy(db: postgres.Sql, token: unknown, secret: string) {
  const id = idZTokenu(token, secret)
  if (!id) return false
  const [w] = await db`select lower(email) as email from mf_waitlist where id = ${id}`
  if (!w) return false
  await db`update mf_waitlist set withdrawn_at = now() where lower(email) = ${w.email} and withdrawn_at is null`
  return true
}
