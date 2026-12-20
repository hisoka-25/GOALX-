-- =========================================================
-- GOALX — FIX CRITIQUES TOURNOIS (concurrence + sécurité)
-- 
-- Corrige 5 bugs qui causeraient des problèmes avec
-- beaucoup d'utilisateurs simultanés :
-- 
-- 1. Inscription atomique (count + insert + débit en 1 transaction)
-- 2. start_tournament verrouillé (FOR UPDATE sur le tournoi)
-- 3. advance_tournament_winner idempotent
-- 4. pay_tournament_winner idempotent
-- 5. Verrouillage wallet (FOR UPDATE)
-- =========================================================

-- ═══ 1. INSCRIPTION ATOMIQUE ═══
-- Remplace la logique JS par une fonction SQL qui fait tout
-- en une seule transaction verrouillée.
create or replace function public.join_tournament(
  p_tournament_id uuid,
  p_user_id uuid
)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  tourney public.tournaments%rowtype;
  player_wallet public.wallets%rowtype;
  already_in boolean;
  current_count int;
  new_balance bigint;
  wallet_id uuid;
  match_started boolean := false;
begin
  -- Verrouiller le tournoi
  select * into tourney
  from public.tournaments
  where id = p_tournament_id
  for update;

  if tourney.id is null then
    return json_build_object('success', false, 'message', 'Tournoi introuvable');
  end if;

  if tourney.status <> 'REGISTRATION' then
    return json_build_object('success', false, 'message', 'Les inscriptions sont fermées');
  end if;

  -- Vérifier si déjà inscrit (avec verrou sur la table)
  select exists(
    select 1 from public.tournament_players
    where tournament_id = p_tournament_id and user_id = p_user_id
    for update
  ) into already_in;

  if already_in then
    return json_build_object('success', false, 'message', 'Déjà inscrit');
  end if;

  -- Compter les inscrits (avec verrou)
  select count(*) into current_count
  from public.tournament_players
  where tournament_id = p_tournament_id
  for update;

  if current_count >= tourney.max_players then
    return json_build_object('success', false, 'message', 'Tournoi complet');
  end if;

  -- Vérifier et verrouiller le wallet
  select * into player_wallet
  from public.wallets
  where user_id = p_user_id
  for update;

  if player_wallet.id is null then
    return json_build_object('success', false, 'message', 'Portefeuille introuvable');
  end if;

  if player_wallet.available_balance < tourney.entry_fee then
    return json_build_object('success', false, 'message', 'Solde insuffisant');
  end if;

  -- Débiter atomiquement
  new_balance := player_wallet.available_balance - tourney.entry_fee;

  update public.wallets
  set available_balance = new_balance
  where id = player_wallet.id;

  -- Transaction
  insert into public.wallet_transactions
    (wallet_id, transaction_type, amount, balance_after, description)
  values
    (player_wallet.id, 'TOURNAMENT_ENTRY', -tourney.entry_fee, new_balance,
     'Inscription tournoi : ' || tourney.name);

  -- Inscrire le joueur
  insert into public.tournament_players (tournament_id, user_id)
  values (p_tournament_id, p_user_id);

  -- Si le tournoi est maintenant plein, le démarrer
  if current_count + 1 >= tourney.max_players then
    -- Verrouiller à nouveau le tournoi pour le démarrage
    select status into match_started
    from public.tournaments
    where id = p_tournament_id
    for update;

    if match_started = 'REGISTRATION' then
      perform public.start_tournament(p_tournament_id);
      match_started := true;
    end if;
  end if;

  return json_build_object(
    'success', true,
    'started', match_started
  );
end;
$$;

revoke all on function public.join_tournament(uuid, uuid) from public;
grant execute on function public.join_tournament(uuid, uuid) to authenticated;

-- ═══ 2. start_tournament VERROUILLÉ + IDEMPOTENT ═══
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
  existing_rounds int;
begin
  -- Verrouiller le tournoi
  select * into tourney
  from public.tournaments
  where id = tournament_uuid
  for update;

  if tourney.id is null then
    raise exception 'TOURNAMENT_NOT_FOUND';
  end if;

  -- IDEMPOTENT : si déjà démarré, ne rien faire
  if tourney.status <> 'REGISTRATION' then
    return;
  end if;

  -- Vérifier qu'il n'y a pas déjà des rounds (anti double-exécution)
  select count(*) into existing_rounds
  from public.tournament_rounds
  where tournament_id = tournament_uuid;

  if existing_rounds > 0 then
    -- Nettoyer et recommencer
    delete from public.tournament_rounds where tournament_id = tournament_uuid;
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

  -- Seeds aléatoires
  with ranked as (
    select user_id, row_number() over (order by random()) - 1 as seed
    from public.tournament_players
    where tournament_id = tournament_uuid
  )
  update public.tournament_players tp
  set seed = ranked.seed
  from ranked
  where tp.user_id = ranked.user_id and tp.tournament_id = tournament_uuid;

  -- Premier tour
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

    if (p1_id is null or p2_id is null) and (p1_id is not null or p2_id is not null) then
      update public.tournament_rounds
      set winner_id = coalesce(p1_id, p2_id), status = 'COMPLETED', completed_at = now()
      where tournament_id = tournament_uuid and round_number = 0 and match_number = i;
    end if;
  end loop;

  -- Tours suivants
  for j in 1..total_rounds - 1 loop
    matches_per_round := tourney.max_players / (power(2, j + 1))::int;
    for i in 0..matches_per_round - 1 loop
      insert into public.tournament_rounds
        (tournament_id, round_number, match_number, status)
      values
        (tournament_uuid, j, i, 'PENDING');
    end loop;
  end loop;

  -- Avancer les BYE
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

-- ═══ 3. advance_tournament_winner IDEMPOTENT ═══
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
  next_count int;
begin
  -- Verrouiller le match actuel
  select * into current_match
  from public.tournament_rounds
  where tournament_id = tournament_uuid and round_number = round_num and match_number = match_num
  for update;

  if current_match.id is null then
    raise exception 'MATCH_NOT_FOUND';
  end if;

  -- IDEMPOTENT : si déjà complété avec un gagnant, vérifier si déjà avancé
  if current_match.status <> 'COMPLETED' or current_match.winner_id is null then
    raise exception 'MATCH_NOT_COMPLETED';
  end if;

  -- Vérifier s'il y a un tour suivant
  select count(*) into next_count
  from public.tournament_rounds
  where tournament_id = tournament_uuid and round_number = round_num + 1;

  -- Si pas de tour suivant = finale
  if next_count = 0 then
    -- IDEMPOTENT : vérifier que le tournoi n'est pas déjà complété
    update public.tournaments
    set status = 'COMPLETED', completed_at = now(), winner_id = current_match.winner_id
    where id = tournament_uuid and status <> 'COMPLETED';
    return;
  end if;

  -- Vérifier si le gagnant est déjà placé dans le tour suivant (idempotent)
  next_match_num := match_num / 2;
  is_player1_slot := (match_num % 2 = 0);

  select * into next_match
  from public.tournament_rounds
  where tournament_id = tournament_uuid and round_number = round_num + 1 and match_number = next_match_num
  for update;

  -- Si déjà placé, ne rien faire (idempotent)
  if (is_player1_slot and next_match.player1_id = current_match.winner_id)
     or (not is_player1_slot and next_match.player2_id = current_match.winner_id) then
    return;
  end if;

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

-- ═══ 4. pay_tournament_winner IDEMPOTENT ═══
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
  winner_amount bigint;
  commission_amount bigint;
  cnt int;
  new_balance bigint;
  already_paid boolean;
begin
  -- Verrouiller le tournoi
  select * into tourney
  from public.tournaments
  where id = tournament_uuid
  for update;

  if tourney.id is null then
    raise exception 'TOURNAMENT_NOT_FOUND';
  end if;
  if tourney.status <> 'COMPLETED' then
    raise exception 'TOURNAMENT_NOT_COMPLETED';
  end if;
  if tourney.winner_id is null then
    raise exception 'NO_WINNER';
  end if;

  -- IDEMPOTENT : vérifier si déjà payé
  select exists(
    select 1 from public.wallet_transactions
    where wallet_id = (select id from public.wallets where user_id = tourney.winner_id)
    and transaction_type = 'TOURNAMENT_WIN'
    and description like '%' || tourney.name || '%'
  ) into already_paid;

  if already_paid then
    return;
  end if;

  -- Calculer la cagnotte
  select count(*) into cnt
  from public.tournament_players
  where tournament_id = tournament_uuid;
  pot_amount := cnt * tourney.entry_fee;

  -- Commission 20%
  commission_amount := round(pot_amount * 0.20);
  winner_amount := pot_amount - commission_amount;

  -- Verrouiller et créditer le wallet du gagnant
  select id into winner_wallet_id
  from public.wallets
  where user_id = tourney.winner_id
  for update;

  if winner_wallet_id is null then
    raise exception 'WINNER_WALLET_NOT_FOUND';
  end if;

  update public.wallets
  set available_balance = available_balance + winner_amount
  where id = winner_wallet_id
  returning available_balance into new_balance;

  insert into public.wallet_transactions
    (wallet_id, transaction_type, amount, balance_after, description)
  values
    (winner_wallet_id, 'TOURNAMENT_WIN', winner_amount, new_balance,
     'Gain tournoi : ' || tourney.name);
end;
$$;

revoke all on function public.pay_tournament_winner(uuid) from public;
