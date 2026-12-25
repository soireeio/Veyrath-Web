revoke all on public.ochre_cloud_saves from authenticated;
grant select, delete on public.ochre_cloud_saves to authenticated;
grant insert (user_id, game_id, slot_key, schema_version, save_data)
  on public.ochre_cloud_saves to authenticated;
grant update (game_id, slot_key, schema_version, save_data)
  on public.ochre_cloud_saves to authenticated;
