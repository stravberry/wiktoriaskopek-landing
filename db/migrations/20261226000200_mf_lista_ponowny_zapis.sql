-- Lista oczekujących: po cofnięciu zgody można zapisać się ponownie, a stary dowód zgody zostaje. NIE uruchamiać na produkcji bez zgody Wiktorii.
-- KROK 2 z 2, dopiero PO publikacji kodu z tej gałęzi: starszy kod zapisu (on conflict (lower(email))) po tej zmianie zwraca błąd.
-- Ta sama nazwa indeksu co w 20261128000000, żeby ponowne uruchomienie wszystkich migracji nie przywracało starego. Idempotentne.
do $$
begin
  if exists (select 1 from pg_index where indexrelid = to_regclass('mf_waitlist_email_key') and indpred is null) then
    drop index mf_waitlist_email_key;
  end if;
  create unique index if not exists mf_waitlist_email_key on mf_waitlist (lower(email)) where withdrawn_at is null;
end $$;
