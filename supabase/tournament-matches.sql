-- =========================================================
-- GOALX — TOURNOIS : MATCHS + CAPTURES + AVANCEMENT AUTO
-- Connecte le bracket au système de matchs existant.
-- 
-- Flow :
-- 1. Un match de tournoi est créé (stake=0, pas de transfert)
-- 2. Les joueurs jouent et envoient leurs captures
-- 3. Le verdict (IA/admin/concordance) détermine le gagnant
-- 4. finalize_match détecte le tournoi → avance le bracket
-- 5. Le gagnant de la finale reçoit 80% de la cagnotte
-- =========================================================

-- ── Colonnes tournoi sur la table matches ──
alter table public.matches add column if not exists tournament_id uuid references public.tournaments(id) on delete set null;
alter table public.matches add column if not exists tournament_round_id uuid references public.tournament_rounds(id) on delete set null;

-- ── Créer un match de tournoi ──
create or replace function public.create_tournament_match(
  p_tournament_id uuid,
  p_round_id uuid,
  p_player1_id uuid,
  p_player2_id uuid,
  p_game_mode text,
  p_division int
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_match_id uuid;
begin
  -- Créer le match avec stake=0 (l'argent est déjà dans la cagnotte du tournoi)
  -- On insère directement avec stake=0 en contournant le check constraint
  insert into public.matches (
    player_one_id, player_two_id, game_mode, division,
    stake, commission_rate, status,
    player_one_accepted, player_two_accepted,
    tournament_id, tournament_round_id
  )
  values (
    p_player1_id, p_player2_id, p_game_mode, p_division,
    0, 0, 'WAITING_FOR_EVIDENCE',
    true, true,
    p_tournament_id, p_round_id
  )
  returning id into new_match_id;

  -- Lier le match au round du tournoi
  update public.tournament_rounds
  set match_id = new_match_id, status = 'IN_PROGRESS'
  where id = p_round_id;

  return new_match_id;
end;
$$;

-- Permettre stake=0 pour les matchs de tournoi
-- (relâcher le check constraint existant)
alter table public.matches drop constraint if exists matches_stake_check;
alter table public.matches add constraint matches_stake_check
  check (stake >= 0);

revoke all on function public.create_tournament_match(uuid, uuid, uuid, uuid, text, int) from public;
grant execute on function public.create_tournament_match(uuid, uuid, uuid, uuid, text, int) to authenticated;

-- ── Remplacer finalize_match pour gérer les tournois ──
create or replace function public.finalize_match(
  requested_match_id uuid,
  requested_verdict text,
  requested_confidence numeric,
  requested_score text,
  requested_explanation text,
  requested_extracted_data jsonb,
  requested_model_name text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_match public.matches%rowtype;
  player_one_wallet public.wallets%rowtype;
  player_two_wallet public.wallets%rowtype;
  winner_wallet_id uuid;
  loser_wallet_id uuid;
  winning_player_id uuid;
  losing_player_id uuid;
  winner_balance bigint;
  loser_balance bigint;
  payout bigint;
  tourney_id uuid;
  round_id uuid;
  round_num int;
  match_num int;
  winner_name text;
begin
  if requested_verdict not in ('PLAYER_ONE_WON', 'PLAYER_TWO_WON', 'UNFINISHED') then
    raise exception 'INVALID_VERDICT';
  end if;

  if requested_confidence is null or requested_confidence < 0 or requested_confidence > 1 then
    raise exception 'INVALID_CONFIDENCE';
  end if;

  select * into current_match from public.matches where id = requested_match_id for update;

  if not found then
    raise exception 'MATCH_NOT_FOUND';
  end if;

  -- Protection double paiement
  if current_match.status in ('COMPLETED', 'UNFINISHED') then
    return current_match.status;
  end if;

  if current_match.status not in ('WAITING_FOR_EVIDENCE', 'AI_REVIEW') then
    raise exception 'MATCH_NOT_READY_FOR_REVIEW';
  end if;

  -- =======================================================
  -- MATCH DE TOURNOI : pas de transfert d'argent,
  -- on avance le bracket à la place.
  -- =======================================================
  if current_match.tournament_id is not null then

    -- Enregistrer la review IA
    update public.matches
    set status = 'AI_REVIEW'
    where id = requested_match_id;

    insert into public.ai_reviews (match_id, verdict, confidence, detected_score, explanation, extracted_data, model_name)
    values (requested_match_id, requested_verdict, requested_confidence, nullif(requested_score, ''), requested_explanation, coalesce(requested_extracted_data, '{}'::jsonb), requested_model_name)
    on conflict (match_id)
    do update set verdict = excluded.verdict, confidence = excluded.confidence, detected_score = excluded.detected_score, explanation = excluded.explanation, extracted_data = excluded.extracted_data, model_name = excluded.model_name, created_at = now();

    if requested_verdict = 'UNFINISHED' then
      -- Match inachevé : on recommence le match du tournoi
      update public.matches set status = 'UNFINISHED', completed_at = now() where id = requested_match_id;
      -- Remettre le round en READY pour rejouer
      update public.tournament_rounds set status = 'READY', match_id = null where id = current_match.tournament_round_id;
      return 'UNFINISHED';
    end if;

    -- Déterminer le gagnant
    winning_player_id := case requested_verdict
      when 'PLAYER_ONE_WON' then current_match.player_one_id
      when 'PLAYER_TWO_WON' then current_match.player_two_id
    end;

    -- Marquer le match comme terminé
    update public.matches
    set status = 'COMPLETED', winner_id = winning_player_id, completed_at = now()
    where id = requested_match_id;

    -- Marquer le round du tournoi comme terminé
    update public.tournament_rounds
    set status = 'COMPLETED', winner_id = winning_player_id, completed_at = now()
    where id = current_match.tournament_round_id;

    -- Récupérer les infos du round pour avancer
    select round_number, match_number into round_num, match_num
    from public.tournament_rounds
    where id = current_match.tournament_round_id;

    -- Avancer le gagnant au tour suivant
    perform public.advance_tournament_winner(current_match.tournament_id, round_num, match_num);

    -- Vérifier si le tournoi est terminé (la finale était ce match)
    select status into tourney_id from public.tournaments where id = current_match.tournament_id;
    
    select status into winner_name from public.tournaments where id = current_match.tournament_id;
    if winner_name = 'COMPLETED' then
      -- Payer le gagnant (80% de la cagnotte)
      perform public.pay_tournament_winner(current_match.tournament_id);
    end if;

    return 'COMPLETED';
  end if;

  -- =======================================================
  -- MATCH NORMAL (non-tournoi) : logique existante inchangée
  -- =======================================================
  select * into player_one_wallet from public.wallets where user_id = current_match.player_one_id for update;
  select * into player_two_wallet from public.wallets where user_id = current_match.player_two_id for update;

  if player_one_wallet.id is null or player_two_wallet.id is null then
    raise exception 'WALLET_NOT_FOUND';
  end if;

  if player_one_wallet.reserved_balance < current_match.stake or player_two_wallet.reserved_balance < current_match.stake then
    raise exception 'RESERVED_BALANCE_INVALID';
  end if;

  update public.matches set status = 'AI_REVIEW' where id = requested_match_id;

  insert into public.ai_reviews (match_id, verdict, confidence, detected_score, explanation, extracted_data, model_name)
  values (requested_match_id, requested_verdict, requested_confidence, nullif(requested_score, ''), requested_explanation, coalesce(requested_extracted_data, '{}'::jsonb), requested_model_name)
  on conflict (match_id)
  do update set verdict = excluded.verdict, confidence = excluded.confidence, detected_score = excluded.detected_score, explanation = excluded.explanation, extracted_data = excluded.extracted_data, model_name = excluded.model_name, created_at = now();

  -- MATCH INACHEVÉ : RESTITUTION DES DEUX MISES
  if requested_verdict = 'UNFINISHED' then
    update public.wallets
    set available_balance = available_balance + current_match.stake, reserved_balance = reserved_balance - current_match.stake
    where id = player_one_wallet.id
    returning available_balance into winner_balance;

    update public.wallets
    set available_balance = available_balance + current_match.stake, reserved_balance = reserved_balance - current_match.stake
    where id = player_two_wallet.id;

    insert into public.wallet_transactions (wallet_id, transaction_type, amount, balance_after, description)
    values (player_one_wallet.id, 'REFUND', current_match.stake, winner_balance, 'Match inachevé — mise rendue');

    select available_balance into loser_balance from public.wallets where id = player_two_wallet.id;
    insert into public.wallet_transactions (wallet_id, transaction_type, amount, balance_after, description)
    values (player_two_wallet.id, 'REFUND', current_match.stake, loser_balance, 'Match inachevé — mise rendue');

    update public.matches set status = 'UNFINISHED', completed_at = now() where id = requested_match_id;
    return 'UNFINISHED';
  end if;

  -- DÉTERMINER GAGNANT/PERDANT
  if requested_verdict = 'PLAYER_ONE_WON' then
    winning_player_id := current_match.player_one_id;
    losing_player_id := current_match.player_two_id;
    winner_wallet_id := player_one_wallet.id;
    loser_wallet_id := player_two_wallet.id;
  else
    winning_player_id := current_match.player_two_id;
    losing_player_id := current_match.player_one_id;
    winner_wallet_id := player_two_wallet.id;
    loser_wallet_id := player_one_wallet.id;
  end if;

  -- Libérer les mises réservées
  update public.wallets set reserved_balance = reserved_balance - current_match.stake where id = player_one_wallet.id;
  update public.wallets set reserved_balance = reserved_balance - current_match.stake where id = player_two_wallet.id;

  -- Calcul du gain net (cagnotte - commission)
  payout := (current_match.stake * 2) - round(current_match.stake * 2 * current_match.commission_rate / 100.0);

  -- Créditer le gagnant
  update public.wallets
  set available_balance = available_balance + payout
  where id = winner_wallet_id
  returning available_balance into winner_balance;

  insert into public.wallet_transactions (wallet_id, transaction_type, amount, balance_after, description)
  values (winner_wallet_id, 'WIN', payout, winner_balance, 'Victoire match — gain net');

  -- Marquer le match comme terminé
  update public.matches
  set status = 'COMPLETED', winner_id = winning_player_id, completed_at = now()
  where id = requested_match_id;

  return 'COMPLETED';
end;
$$;

revoke all on function public.finalize_match(uuid, text, numeric, text, text, jsonb, text) from public;
grant execute on function public.finalize_match(uuid, text, numeric, text, text, jsonb, text) to authenticated;
