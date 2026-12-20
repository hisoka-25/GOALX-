-- =========================================================
-- GOALX — MODULE TOURNOIS (élimination directe)
-- 
-- Format : 8 ou 16 joueurs, 1 défaite = éliminé,
-- le gagnant de la finale prend la cagnotte.
-- Entrée : minimum 500 FCFA, par multiples de 500.
--
-- Tables créées :
--   tournaments          — définition du tournoi
--   tournament_players   — participants inscrits
--   tournament_rounds    — matchs du bracket
-- =========================================================

-- ── Table des tournois ──
create table if not exists public.tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status text not null default 'REGISTRATION'
    check (status in ('REGISTRATION', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
  max_players int not null default 8
    check (max_players in (4, 8, 16)),
  entry_fee bigint not null default 500
    check (entry_fee >= 500 and entry_fee % 500 = 0),
  current_round int not null default 0,
  winner_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz
);

-- ── Table des participants ──
create table if not exists public.tournament_players (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  seed int, -- position dans le bracket (0-indexed)
  eliminated boolean not null default false,
  eliminated_round int,
  joined_at timestamptz not null default now(),
  unique(tournament_id, user_id)
);

create index if not exists tournament_players_tournament_index
  on public.tournament_players(tournament_id);

create index if not exists tournament_players_user_index
  on public.tournament_players(user_id);

-- ── Table des matchs du bracket ──
create table if not exists public.tournament_rounds (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  round_number int not null, -- 0 = quart de finale (pour 8), 0 = 8e pour 16
  match_number int not null, -- position dans le tour (0-indexed)
  -- match_id lie au match GOALX existant quand le match est cree
  match_id uuid references public.matches(id) on delete set null,
  player1_id uuid references public.profiles(id) on delete set null,
  player2_id uuid references public.profiles(id) on delete set null,
  winner_id uuid references public.profiles(id) on delete set null,
  status text not null default 'PENDING'
    check (status in ('PENDING', 'READY', 'IN_PROGRESS', 'COMPLETED', 'BYE')),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  unique(tournament_id, round_number, match_number)
);

create index if not exists tournament_rounds_tournament_index
  on public.tournament_rounds(tournament_id);

create index if not exists tournament_rounds_status_index
  on public.tournament_rounds(status);

-- ── Politique RLS ──
alter table public.tournaments enable row level security;
alter table public.tournament_players enable row level security;
alter table public.tournament_rounds enable row level security;

-- Les joueurs peuvent voir les tournois
drop policy if exists "tournois_select_public" on public.tournaments;
create policy "tournois_select_public" on public.tournaments
  for select to authenticated using (true);

-- Les joueurs peuvent voir les participants
drop policy if exists "tournois_players_select_public" on public.tournament_players;
create policy "tournois_players_select_public" on public.tournament_players
  for select to authenticated using (true);

-- Les joueurs peuvent voir les matchs du bracket
drop policy if exists "tournois_rounds_select_public" on public.tournament_rounds;
create policy "tournois_rounds_select_public" on public.tournament_rounds
  for select to authenticated using (true);

-- Un joueur peut s'inscrire lui-même
drop policy if exists "tournois_players_insert_own" on public.tournament_players;
create policy "tournois_players_insert_own" on public.tournament_players
  for insert to authenticated with check (user_id = auth.uid());

-- Un joueur peut se désinscrire (avant le début)
drop policy if exists "tournois_players_delete_own" on public.tournament_players;
create policy "tournois_players_delete_own" on public.tournament_players
  for delete to authenticated using (user_id = auth.uid());

-- ── Fonction : calculer la cagnotte du tournoi ──
create or replace function public.get_tournament_pot(tournament_uuid uuid)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  fee bigint;
  cnt int;
begin
  select entry_fee into fee from public.tournaments where id = tournament_uuid;
  select count(*) into cnt from public.tournament_players where tournament_id = tournament_uuid;
  return cnt * fee;
end;
$$;

grant execute on function public.get_tournament_pot(uuid) to authenticated;

-- ── Fonction : générer le bracket quand le tournoi est plein ──
create or replace function public.start_tournament(tournament_uuid uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  tourney public.tournaments%rowtype;
  player_count int;
  round_count int;
  matches_per_round int;
  player_ids uuid[];
  i int;
  j int;
  total_rounds int;
begin
  select * into tourney from public.tournaments where id = tournament_uuid;
  if tourney.id is null then
    raise exception 'TOURNAMENT_NOT_FOUND';
  end if;
  if tourney.status <> 'REGISTRATION' then
    raise exception 'TOURNAMENT_NOT_IN_REGISTRATION';
  end if;

  -- Compter les inscrits
  select count(*) into player_count
  from public.tournament_players
  where tournament_id = tournament_uuid;

  if player_count < tourney.max_players then
    raise exception 'TOURNAMENT_NOT_FULL';
  end if;

  -- Nombre de tours : log2(max_players)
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

  -- Créer les matchs du premier tour
  matches_per_round := tourney.max_players / 2;
  for i in 0..matches_per_round - 1 loop
    select user_id into player_ids[1]
    from public.tournament_players
    where tournament_id = tournament_uuid and seed = i * 2;

    select user_id into player_ids[2]
    from public.tournament_players
    where tournament_id = tournament_uuid and seed = i * 2 + 1;

    insert into public.tournament_rounds
      (tournament_id, round_number, match_number, player1_id, player2_id, status)
    values
      (tournament_uuid, 0, i, player_ids[1], player_ids[2],
       case when player_ids[1] is null or player_ids[2] is null then 'BYE' else 'READY' end);

    -- Si BYE, marquer le joueur présent comme gagnant automatiquement
    if (player_ids[1] is null or player_ids[2] is null)
       and (player_ids[1] is not null or player_ids[2] is not null) then
      update public.tournament_rounds
      set winner_id = coalesce(player_ids[1], player_ids[2]), status = 'COMPLETED', completed_at = now()
      where tournament_id = tournament_uuid and round_number = 0 and match_number = i;
    end if;
  end loop;

  -- Créer les tours suivants (vides)
  for j in 1..total_rounds - 1 loop
    matches_per_round := tourney.max_players / power(2, j + 1);
    for i in 0..matches_per_round - 1 loop
      insert into public.tournament_rounds
        (tournament_id, round_number, match_number, status)
      values
        (tournament_uuid, j, i, 'PENDING');
    end loop;
  end loop;

  -- Démarrer le tournoi
  update public.tournaments
  set status = 'IN_PROGRESS', started_at = now(), current_round = 0
  where id = tournament_uuid;
end;
$$;

revoke all on function public.start_tournament(uuid) from public;
-- Pas de grant public : seul l'admin (service_role) appelle cette fonction.

-- ── Fonction : faire avancer le gagnant vers le tour suivant ──
create or replace function public.advance_tournament_winner(
  tournament_uuid uuid,
  round_num int,
  match_num int
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_match public.tournament_rounds%rowtype;
  next_match public.tournament_rounds%rowtype;
  next_match_num int;
  is_player1_slot boolean;
begin
  select * into current_match
  from public.tournament_rounds
  where tournament_id = tournament_uuid and round_number = round_num and match_number = match_num;

  if current_match.id is null then
    raise exception 'MATCH_NOT_FOUND';
  end if;
  if current_match.status <> 'COMPLETED' or current_match.winner_id is null then
    raise exception 'MATCH_NOT_COMPLETED';
  end if;

  -- Si c'est la finale, déclarer le gagnant du tournoi
  select count(*) into next_match_num
  from public.tournament_rounds
  where tournament_id = tournament_uuid and round_number = round_num + 1;

  if next_match_num = 0 then
    update public.tournaments
    set status = 'COMPLETED', completed_at = now(), winner_id = current_match.winner_id
    where id = tournament_uuid;
    return;
  end if;

  -- Calculer le match suivant
  next_match_num := match_num / 2;
  is_player1_slot := (match_num % 2 = 0);

  select * into next_match
  from public.tournament_rounds
  where tournament_id = tournament_uuid and round_number = round_num + 1 and match_number = next_match_num;

  if is_player1_slot then
    update public.tournament_rounds
    set player1_id = current_match.winner_id,
        status = case when player2_id is not null then 'READY' else 'PENDING' end
    where id = next_match.id;
  else
    update public.tournament_rounds
    set player2_id = current_match.winner_id,
        status = case when player1_id is not null then 'READY' else 'PENDING' end
    where id = next_match.id;
  end if;
end;
$$;

revoke all on function public.advance_tournament_winner(uuid, int, int) from public;
grant execute on function public.advance_tournament_winner(uuid, int, int) to authenticated;

-- ── Fonction : payer le gagnant du tournoi ──
create or replace function public.pay_tournament_winner(tournament_uuid uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  tourney public.tournaments%rowtype;
  winner_wallet_id uuid;
  pot_amount bigint;
  cnt int;
  new_balance bigint;
begin
  select * into tourney from public.tournaments where id = tournament_uuid;
  if tourney.id is null then
    raise exception 'TOURNAMENT_NOT_FOUND';
  end if;
  if tourney.status <> 'COMPLETED' then
    raise exception 'TOURNAMENT_NOT_COMPLETED';
  end if;
  if tourney.winner_id is null then
    raise exception 'NO_WINNER';
  end if;

  -- Calculer la cagnotte
  select count(*) into cnt
  from public.tournament_players
  where tournament_id = tournament_uuid;
  pot_amount := cnt * tourney.entry_fee;

  -- Créditer le gagnant
  select id into winner_wallet_id
  from public.wallets
  where user_id = tourney.winner_id;

  if winner_wallet_id is null then
    raise exception 'WINNER_WALLET_NOT_FOUND';
  end if;

  update public.wallets
  set available_balance = available_balance + pot_amount
  where id = winner_wallet_id
  returning available_balance into new_balance;

  insert into public.wallet_transactions
    (wallet_id, transaction_type, amount, balance_after, description)
  values
    (winner_wallet_id, 'TOURNAMENT_WIN', pot_amount, new_balance,
     'Gain tournoi : ' || tourney.name);
end;
$$;

revoke all on function public.pay_tournament_winner(uuid) from public;
-- Pas de grant public : seul l'admin appelle cette fonction.
