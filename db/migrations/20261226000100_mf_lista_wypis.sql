-- Lista oczekujących w sklepie: data cofnięcia zgody i codzienne czyszczenie. NIE uruchamiać na produkcji bez zgody Wiktorii.
-- KROK 1 z 2, PRZED publikacją kodu z tej gałęzi. Zapisy w obecnej wersji sklepu działają po nim bez zmian. Idempotentne.
alter table mf_waitlist add column if not exists withdrawn_at timestamptz;

-- Okresy z polityki, sekcja 5. Wycofane wiersze zostają jako dowód zgody.
create or replace function mf_lista_retencja() returns void language sql set search_path = public as $$
  update mf_waitlist set ip_hash = null where ip_hash is not null and created_at < now() - interval '7 days';
  delete from mf_waitlist where withdrawn_at is null and created_at < now() - interval '24 months';
  delete from mf_waitlist where withdrawn_at < now() - interval '5 years';
$$;
revoke execute on function mf_lista_retencja() from public;

do $$
begin
  -- Strona może tylko wpisać datę cofnięcia: bez zmiany adresu i treści zgody, bez usuwania.
  if exists (select 1 from pg_roles where rolname = 'mf_app') then
    execute 'grant update (withdrawn_at) on mf_waitlist to mf_app';
  end if;
  -- Czyści tylko to zadanie. cron.schedule z nazwą nie dubluje zadania.
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('mf-lista-retencja', '27 3 * * *', 'select public.mf_lista_retencja()');
  else
    raise warning 'Brak pg_cron: codzienne czyszczenie listy oczekujących NIE jest ustawione';
  end if;
end $$;
