create or replace function public.ochre_upsert_cloud_save(
  p_game_id text,
  p_slot_key text,
  p_schema_version integer,
  p_save_data jsonb
)
returns table (
  id uuid,
  game_id text,
  slot_key text,
  schema_version integer,
  revision bigint,
  updated_at timestamptz
)
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  return query
  insert into public.ochre_cloud_saves (
    user_id, game_id, slot_key, schema_version, save_data
  )
  values (
    auth.uid(), p_game_id, p_slot_key, p_schema_version, p_save_data
  )
  on conflict (user_id, game_id, slot_key)
  do update set
    schema_version = excluded.schema_version,
    save_data = excluded.save_data
  returning
    ochre_cloud_saves.id,
    ochre_cloud_saves.game_id,
    ochre_cloud_saves.slot_key,
    ochre_cloud_saves.schema_version,
    ochre_cloud_saves.revision,
    ochre_cloud_saves.updated_at;
end;
$$;

revoke all on function public.ochre_upsert_cloud_save(text, text, integer, jsonb) from public, anon, authenticated;
grant execute on function public.ochre_upsert_cloud_save(text, text, integer, jsonb) to authenticated;
