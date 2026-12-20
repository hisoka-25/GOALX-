-- =========================================================
-- GOALX — MIGRATION TOURNOIS : CODE + CRÉATION JOUEUR
-- Ajoute les colonnes code et created_by.
-- Permet à n'importe quel joueur de créer un tournoi
-- et de partager un code d'invitation.
-- =========================================================

-- Colonne code (unique, 6 caractères)
alter table public.tournaments add column if not exists code text unique;
alter table public.tournaments add column if not exists created_by uuid references public.profiles(id) on delete set null;

-- Index sur le code
create index if not exists tournaments_code_index on public.tournaments(code);

-- Permettre aux joueurs d'insérer des tournois
drop policy if exists "tournois_insert_authenticated" on public.tournaments;
create policy "tournois_insert_authenticated" on public.tournaments
  for insert to authenticated with check (true);

-- Permettre au créateur de modifier son tournoi
drop policy if exists "tournois_update_creator" on public.tournaments;
create policy "tournois_update_creator" on public.tournaments
  for update to authenticated using (created_by = auth.uid() or created_by is null);

-- ── Fonction : créer un tournoi avec code auto-généré ──
create or replace function public.create_tournament(
  p_name text,
  p_max_players int,
  p_entry_fee bigint,
  p_creator_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id uuid;
  new_code text;
  chars text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  i int;
begin
  if p_max_players not in (4, 8, 16) then
    raise exception 'INVALID_MAX_PLAYERS';
  end if;
  if p_entry_fee < 500 or p_entry_fee % 500 <> 0 then
    raise exception 'INVALID_ENTRY_FEE';
  end if;

  -- Générer un code unique de 6 caractères
  loop
    new_code := '';
    for i in 1..6 loop
      new_code := new_code || substr(chars, floor(random() * length(chars) + 1)::int, 1);
    end loop;
    -- Vérifier l'unicité
    if not exists (select 1 from public.tournaments where code = new_code) then
      exit;
    end if;
  end loop;

  insert into public.tournaments (name, max_players, entry_fee, code, created_by, status)
  values (p_name, p_max_players, p_entry_fee, new_code, p_creator_id, 'REGISTRATION')
  returning id into new_id;

  return new_id;
end;
$$;

revoke all on function public.create_tournament(text, int, bigint, uuid) from public;
grant execute on function public.create_tournament(text, int, bigint, uuid) to authenticated;

-- ── Modifier start_tournament pour accepter un tournoi non plein (BYE) ──
create or replace function public.start_tournament(tournament_uuid uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  tourney public.tournaments%rowtype;
  player_count int;
  total_rounds int;
  matches_per_round int;
  i int;
  j int;
  p1_id uuid;
  p2_id uuid;
begin
  select * into tourney from public.tournaments where id = tournament_uuid;
  if tourney.id is null then
    raise exception 'TOURNAMENT_NOT_FOUND';
  end if;
  if tourney.status <> 'REGISTRATION' then
    raise exception 'TOURNAMENT_NOT_IN_REGISTRATION';
  end if;

  select count(*) into player_count
  from public.tournament_players
  where tournament_id = tournament_uuid;

  if player_count < 2 then
    raise exception 'TOURNAMENT_NEEDS_AT_LEAST_2';
  end if;

  total_rounds := case tourney.max_players
    when 4 then 2
    when 8 then 3
    when 16 then 4
  end;

  -- Assigner les seeds aléatoirement
  with ranked as (
    select user_id, row_number() over (order by random()) - 1 as seed
    from public.tournament_players
    where tournament_id = tournament_uuid
  )
  update public.tournament_players tp
  set seed = ranked.seed
  from ranked
  where tp.user_id = ranked.user_id and tp.tournament_id = tournament_uuid;

  -- Premier tour : remplir avec BYE si pas assez de joueurs
  matches_per_round := tourney.max_players / 2;
  for i in 0..matches_per_round - 1 loop
    select user_id into p1_id
    from public.tournament_players
    where tournament_id = tournament_uuid and seed = i * 2;

    select user_id into p2_id
    from public.tournament_players
    where tournament_id = tournament_uuid and seed = i * 2 + 1;

    insert into public.tournament_rounds
      (tournament_id, round_number, match_number, player1_id, player2_id, status)
    values
      (tournament_uuid, 0, i, p1_id, p2_id,
       case when p1_id is null or p2_id is null then 'BYE' else 'READY' end);

    -- Si BYE, le joueur présent gagne automatiquement
    if (p1_id is null or p2_id is null) and (p1_id is not null or p2_id is not null) then
      update public.tournament_rounds
      set winner_id = coalesce(p1_id, p2_id), status = 'COMPLETED', completed_at = now()
      where tournament_id = tournament_uuid and round_number = 0 and match_number = i;
    end if;
  end loop;

  -- Tours suivants (vides)
  for j in 1..total_rounds - 1 loop
    matches_per_round := tourney.max_players / power(2, j + 1)::int;
    for i in 0..matches_per_round - 1 loop
      insert into public.tournament_rounds
        (tournament_id, round_number, match_number, status)
      values
        (tournament_uuid, j, i, 'PENDING');
    end loop;
  end loop;

  -- Avancer les BYE du premier tour
  for i in 0..(tourney.max_players / 2 - 1) loop
    perform public.advance_tournament_winner(tournament_uuid, 0, i);
  end loop;

  update public.tournaments
  set status = 'IN_PROGRESS', started_at = now(), current_round = 0
  where id = tournament_uuid;
end;
$$;

revoke all on function public.start_tournament(uuid) from public;
grant execute on function public.start_tournament(uuid) to authenticated;
