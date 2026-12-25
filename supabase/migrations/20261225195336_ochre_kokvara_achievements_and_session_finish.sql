alter table public.ochre_achievements
  add column if not exists title_en text not null default '',
  add column if not exists description_en text not null default '';

insert into public.ochre_achievements(game_id,achievement_key,title,description,title_en,description_en,points,is_secret,is_active)
values
 ('kokvara-oath','prologue_complete','İlk Yemin','Sakin Oba’daki başlangıç yolculuğunu tamamla.','First Oath','Complete the opening journey in Sakin Oba.',100,false,true),
 ('kokvara-oath','first_blood','İlk Çatışma','İlk düşmanı yen.','First Clash','Defeat your first enemy.',50,false,true),
 ('kokvara-oath','regional_boss','Bölge Muhafızı','Bir bölgenin boss karşılaşmasını tamamla.','Regional Guardian','Defeat a regional boss.',150,false,true),
 ('kokvara-oath','all_regions','Dokuz Kök','Dokuz bölgenin tamamını tamamla.','Nine Roots','Complete all nine regions.',500,false,true)
on conflict (game_id,achievement_key) do update set
 title=excluded.title, description=excluded.description,
 title_en=excluded.title_en, description_en=excluded.description_en,
 points=excluded.points, is_active=true;

create or replace function public.ochre_end_game_session(p_session_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  update public.ochre_game_sessions
  set ended_at = pg_catalog.now()
  where session_id = p_session_id
    and user_id = (select auth.uid())
    and ended_at is null;
end;
$$;
revoke all on function public.ochre_end_game_session(uuid) from public, anon;
grant execute on function public.ochre_end_game_session(uuid) to authenticated;
