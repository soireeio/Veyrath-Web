-- Explicitly deny client access to raw store transaction records.
create policy "No client access to store transactions"
  on public.ochre_purchase_transactions
  for all to anon, authenticated
  using (false)
  with check (false);

-- Keep the game visible in the account catalog while it is still in development.
insert into public.ochre_game_catalog (game_id, title, status, platforms)
values ('kokvara-oath', 'Kokvara Oath', 'in_development', array['PC (Steam)', 'Android (Google Play)'])
on conflict (game_id) do update
set platforms = excluded.platforms;
