-- Lista testów Szpulki (double opt-in). NIE uruchamiać na produkcji bez zgody Wiktorii.
-- Idempotentne. Dostęp tylko z serwera (RLS włączone, rola mf_app).
-- Jeden aktywny wiersz na adres. Wypisany wiersz zostaje okrojony jako dowód zgody (5 lat).
create table if not exists szpulka_zapisy (
  id bigserial primary key,
  email text not null check (email = lower(email)),
  use_case text check (use_case in ('rolka', 'wakacje', 'youtube')),
  hardware text check (hardware in ('mac-apple', 'mac-intel', 'iphone', 'inny')),
  consent_version text not null,
  consent_text text not null,
  utm jsonb not null default '{}'::jsonb,
  ip_hash text,
  confirm_hash text unique,
  confirm_expires_at timestamptz,
  unsub_hash text not null,
  mail_sent_at timestamptz,
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz
);
create unique index if not exists szpulka_zapisy_aktywny_idx on szpulka_zapisy (email) where unsubscribed_at is null;
create index if not exists szpulka_zapisy_unsub_idx on szpulka_zapisy (unsub_hash);
alter table szpulka_zapisy enable row level security;

-- Okresy z polityki, sekcja 9.
create or replace function szpulka_retencja() returns void language sql set search_path = public as $$
  delete from szpulka_zapisy where confirmed_at is null and created_at < now() - interval '7 days';
  update szpulka_zapisy set ip_hash = null where ip_hash is not null and created_at < now() - interval '7 days';
  delete from szpulka_zapisy where unsubscribed_at < now() - interval '5 years';
$$;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'mf_app') then
    execute 'grant select, insert, update, delete on szpulka_zapisy to mf_app';
    execute 'grant usage on sequence szpulka_zapisy_id_seq to mf_app';
    execute 'grant execute on function szpulka_retencja() to mf_app';
    if not exists (select 1 from pg_policies where tablename = 'szpulka_zapisy' and policyname = 'mf_app_all') then
      execute 'create policy mf_app_all on szpulka_zapisy for all to mf_app using (true) with check (true)';
    end if;
  end if;
  -- Codzienne czyszczenie (Supabase). Lokalnie bez pg_cron pomijamy. cron.schedule z nazwą nie dubluje zadania.
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('szpulka-retencja', '17 3 * * *', 'select public.szpulka_retencja()');
  end if;
end $$;
