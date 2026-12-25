// Lista testów Szpulki: zapis, potwierdzenie (double opt-in), wypis. Tylko serwer.
import { createHmac } from "node:crypto"
import { Resend } from "resend"
import { onlyUtm, randomToken, resendConfigured, sha256 } from "@/lib/mf/core"
import { SELLER } from "@/lib/mf/config"
import { sql } from "@/lib/mf/db"
import { mailFrom, origin, replyTo, secret } from "@/lib/mf/server"
import { NAZWA, zapisyWlaczone } from "@/components/szpulka/ustawienia"
import { ZGODA } from "@/components/szpulka/zapis/teksty"

/** Wyłącznik + komplet ustawień serwera. */
export const serwerGotowy = () =>
  zapisyWlaczone() && Boolean(process.env.DATABASE_URL) && (process.env.MF_SECRET?.length ?? 0) >= 32

const limitDzienny = () => Number(process.env.SZPULKA_MAIL_DZIENNIE || 40) // wspólny darmowy Resend: 100 / dobę
const unsubToken = (email: string) => createHmac("sha256", secret()).update(`szpulka-wypis:${email}`).digest("base64url")

export function tresciMaila(potwierdz: string, usun: string) {
  const wstep = `Ten adres wpisano na listę testów ${NAZWA.d}, aplikacji na Maca do montażu filmów z AI.`
  const koniec = "Link działa 7 dni. Jeśli to pomyłka, nic nie rób: bez potwierdzenia nie napiszemy więcej i po 7 dniach usuniemy adres."
  const stopka = `${SELLER.name}, ${SELLER.address}, ${SELLER.email}`
  return {
    subject: `Potwierdź zapis na testy ${NAZWA.d}`,
    text: `${wstep}\n\nPotwierdź zapis: ${potwierdz}\n\n${koniec}\n\nMożesz też usunąć go od razu. Usuń mój adres: ${usun}\n\n${stopka}`,
    html: `<div style="font-family:-apple-system,Segoe UI,sans-serif;font-size:16px;line-height:1.5;color:#171719;max-width:480px"><p>${wstep}</p><p><a href="${potwierdz}" style="display:inline-block;background:#171719;color:#fff;padding:14px 24px;border-radius:14px;text-decoration:none;font-weight:700">Potwierdzam</a></p><p>${koniec}</p><p>Możesz też usunąć go od razu: <a href="${usun}" style="color:#171719">Usuń mój adres</a></p><p style="font-size:13px;color:#5f5f66">${stopka}</p></div>`,
  }
}

async function wyslijMail(email: string, token: string) {
  const w = unsubToken(email)
  const m = tresciMaila(`${origin()}/szpulka?potwierdz=${token}#zapis`, `${origin()}/szpulka?wypis=${w}#zapis`)
  if (!resendConfigured(process.env.RESEND_API_KEY) && process.env.MF_MAIL_MODE === "outbox") {
    await sql()`insert into mf_mail_outbox (idempotency_key, to_email, subject, body_text, body_html)
                values (${`szpulka/${sha256(token)}`}, ${email}, ${m.subject}, ${m.text}, ${m.html}) on conflict (idempotency_key) do nothing`
    return
  }
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send(
    {
      from: mailFrom(), to: email, replyTo: replyTo(), ...m,
      headers: { "List-Unsubscribe": `<${origin()}/api/szpulka/wypis?t=${w}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    },
    { idempotencyKey: `szpulka/${sha256(token)}` },
  )
  if (error) throw new Error(`Resend: ${error.name}`)
}

/** Jeden aktywny wiersz na adres. Potwierdzony albo czekający na ważny link: bez nowego maila, ta sama odpowiedź. */
export async function zapisz(d: { email: string; cel: string | null; utm: Record<string, string>; ipHash: string }): Promise<"ok" | "limit"> {
  const db = sql()
  await db`select szpulka_retencja()` // dodatkowo do crona z migracji
  const [{ ip, doba }] = await db`
    select count(*) filter (where ip_hash = ${d.ipHash} and mail_sent_at > now() - interval '1 hour')::int as ip,
           count(*) filter (where mail_sent_at > now() - interval '24 hours')::int as doba
    from szpulka_zapisy`
  if (ip >= 5 || doba >= limitDzienny()) return "limit"
  const token = randomToken()
  const utm = onlyUtm(d.utm)
  // Po wypisaniu powstaje nowy wiersz: starego dowodu zgody nie nadpisujemy.
  const rows = await db`
    insert into szpulka_zapisy (email, use_case, consent_version, consent_text, utm, ip_hash, confirm_hash, confirm_expires_at, unsub_hash, mail_sent_at)
    values (${d.email}, ${d.cel}, ${ZGODA.wersja}, ${ZGODA.tekst}, ${db.json(utm)}, ${d.ipHash}, ${sha256(token)}, now() + interval '7 days', ${sha256(unsubToken(d.email))}, now())
    on conflict (email) where unsubscribed_at is null do update set
      use_case = coalesce(excluded.use_case, szpulka_zapisy.use_case), consent_version = excluded.consent_version, consent_text = excluded.consent_text,
      utm = excluded.utm, ip_hash = excluded.ip_hash, confirm_hash = excluded.confirm_hash, confirm_expires_at = excluded.confirm_expires_at,
      mail_sent_at = now(), created_at = now()
    where szpulka_zapisy.confirmed_at is null and (szpulka_zapisy.confirm_expires_at < now() or szpulka_zapisy.mail_sent_at is null)
    returning email`
  if (!rows.length) return "ok"
  try {
    await wyslijMail(d.email, token)
  } catch (e) {
    // Mail nie wyszedł: następna próba ma wysłać go od nowa.
    await db`update szpulka_zapisy set mail_sent_at = null where email = ${d.email} and unsubscribed_at is null`
    throw e
  }
  return "ok"
}

export async function potwierdzZapis(token: string, sprzet: string | null) {
  const rows = await sql()`
    update szpulka_zapisy set confirmed_at = coalesce(confirmed_at, now()), hardware = coalesce(${sprzet}, hardware)
    where confirm_hash = ${sha256(token)} and unsubscribed_at is null and (confirmed_at is not null or confirm_expires_at > now())
    returning email`
  return rows.length > 0
}

/** Niepotwierdzony zapis znika od razu. Potwierdzony zostaje tylko jako dowód zgody (e-mail, zgoda, trzy daty). */
export async function wypiszZListy(token: string) {
  const db = sql()
  const h = sha256(token)
  const usuniete = await db`delete from szpulka_zapisy where unsub_hash = ${h} and confirmed_at is null returning id`
  const wypisane = await db`
    update szpulka_zapisy set unsubscribed_at = coalesce(unsubscribed_at, now()), use_case = null, hardware = null,
      utm = '{}'::jsonb, ip_hash = null, confirm_hash = null, confirm_expires_at = null, mail_sent_at = null
    where unsub_hash = ${h} returning id`
  // Drugie kliknięcie po skasowaniu niepotwierdzonego zapisu nie znajdzie już adresu (false).
  return usuniete.length + wypisane.length > 0
}

export const poprawnyToken = (t: unknown): t is string => typeof t === "string" && /^[A-Za-z0-9_-]{20,100}$/.test(t)
