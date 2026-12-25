import { AdminShell, Card, Tile, td, th, when } from "@/components/admin/shell"
import { requireAdmin } from "@/lib/admin/server"
import { sql } from "@/lib/mf/db"
import { linkWypisu } from "@/lib/mf/lista"
import { secret } from "@/lib/mf/server"

// Podgląd zapisów: lista oczekujących (mf_waitlist, bez osób, które cofnęły zgodę) i zgody marketingowe z prób. Wysyłka kampanii dopiero w kolejnym etapie,
// zawsze po kliknięciu „Wyślij” z liczbą odbiorców i potwierdzeniem.
export default async function Newsletter() {
  const email = await requireAdmin()
  const db = sql()
  // Zapytania po kolei: równoległe połączenia przez pooler Supabase wieszały renderowanie strony.
  const [s] = await db`select (select count(*) from mf_waitlist where withdrawn_at is null)::int as waitlist,
              (select count(*) from mf_waitlist where marketing_consent and withdrawn_at is null)::int as waitlist_ok,
              (select count(distinct lower(email)) from mf_trials where marketing_consent)::int as trial_ok`
  const list = await db`select id, lower(email) as email, marketing_consent, created_at from mf_waitlist where withdrawn_at is null order by created_at desc limit 300`
  return (
    <AdminShell email={email} active="/admin/newsletter" title="Newsletter">
      <section className="mb-4 grid gap-4 sm:grid-cols-3">
        <Tile label="Zapisy na listę" value={String(s.waitlist)} />
        <Tile label="Ze zgodą marketingową" value={String(s.waitlist_ok)} sub="z listy oczekujących" />
        <Tile label="Zgody z darmowej próby" value={String(s.trial_ok)} />
      </section>
      <Card title="Lista oczekujących" note="Gdy ktoś napisze, że chce się wypisać, kliknij „Wypisz” i potwierdź. Kampanie i segmenty dojdą w kolejnym etapie. Nic nie wysyła się samo.">
        <table className="w-full min-w-[560px]">
          <thead><tr><th className={th}>Data</th><th className={th}>E-mail</th><th className={th}>Zgoda marketingowa</th><th className={th}>Wypis</th></tr></thead>
          <tbody className="divide-y divide-[var(--mf-surface-hover)]">
            {list.length === 0 && <tr><td className={td} colSpan={4}>Brak zapisów.</td></tr>}
            {list.map((r, i) => (
              <tr key={i}>
                <td className={td}>{when(r.created_at)}</td>
                <td className={`${td} break-all`}>{r.email}</td>
                <td className={td}>{r.marketing_consent ? "Tak" : "Nie"}</td>
                <td className={td}><a className="underline underline-offset-2" href={linkWypisu(r.id, secret())} target="_blank" rel="noreferrer" aria-label={`Wypisz ${r.email}`}>Wypisz</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </AdminShell>
  )
}
