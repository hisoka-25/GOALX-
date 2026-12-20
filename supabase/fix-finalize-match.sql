-- =========================================================
-- GOALX — FIX FINALIZE_MATCH (bug variables type mismatch)
-- Corrige le bug où tourney_id (uuid) stockait un status (text)
-- et winner_name (text) stockait un status (text).
-- Réécrit finalize_match proprement avec les bonnes variables.
-- =========================================================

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
  tourney_status text;
  round_num int;
  match_num int;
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
      update public.matches set status = 'UNFINISHED', completed_at = now() where id = requested_match_id;
      update public.tournament_rounds set status = 'READY', match_id = null where id = current_match.tournament_round_id;
      return 'UNFINISHED';
    end if;

    -- Gagnant
    winning_player_id := case requested_verdict
      when 'PLAYER_ONE_WON' then current_match.player_one_id
      when 'PLAYER_TWO_WON' then current_match.player_two_id
    end;

    -- Marquer match terminé
    update public.matches
    set status = 'COMPLETED', winner_id = winning_player_id, completed_at = now()
    where id = requested_match_id;

    -- Marquer round terminé
    update public.tournament_rounds
    set status = 'COMPLETED', winner_id = winning_player_id, completed_at = now()
    where id = current_match.tournament_round_id;

    -- Récupérer round_number et match_number pour avancer
    select round_number, match_number into round_num, match_num
    from public.tournament_rounds
    where id = current_match.tournament_round_id;

    -- Avancer le gagnant
    perform public.advance_tournament_winner(current_match.tournament_id, round_num, match_num);

    -- Vérifier si le tournoi est terminé
    select status into tourney_status from public.tournaments where id = current_match.tournament_id;
    if tourney_status = 'COMPLETED' then
      perform public.pay_tournament_winner(current_match.tournament_id);
    end if;

    return 'COMPLETED';
  end if;

  -- =======================================================
  -- MATCH NORMAL (non-tournoi) : logique existante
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

  -- MATCH INACHEVÉ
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

  -- Gagnant/perdant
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

  -- Libérer mises réservées
  update public.wallets set reserved_balance = reserved_balance - current_match.stake where id = player_one_wallet.id;
  update public.wallets set reserved_balance = reserved_balance - current_match.stake where id = player_two_wallet.id;

  -- Gain net
  payout := (current_match.stake * 2) - round(current_match.stake * 2 * current_match.commission_rate / 100.0);

  -- Créditer gagnant
  update public.wallets
  set available_balance = available_balance + payout
  where id = winner_wallet_id
  returning available_balance into winner_balance;

  insert into public.wallet_transactions (wallet_id, transaction_type, amount, balance_after, description)
  values (winner_wallet_id, 'WIN', payout, winner_balance, 'Victoire match — gain net');

  update public.matches
  set status = 'COMPLETED', winner_id = winning_player_id, completed_at = now()
  where id = requested_match_id;

  return 'COMPLETED';
end;
$$;

revoke all on function public.finalize_match(uuid, text, numeric, text, text, jsonb, text) from public;
grant execute on function public.finalize_match(uuid, text, numeric, text, text, jsonb, text) to authenticated;
