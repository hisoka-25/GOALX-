-- =========================================================
-- COMMISSION TOURNOIS ÉVÉNEMENTIELS : 37.5%
-- Gagnant reçoit 62.5% | GOALX garde 37.5%
-- (Les tournois classiques restent à 20%)
-- =========================================================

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
  commission_rate numeric;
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

  -- Calculer la cagnotte totale
  select count(*) into cnt
  from public.tournament_players
  where tournament_id = tournament_uuid;
  pot_amount := cnt * tourney.entry_fee;

  -- Commission : 37.5% pour les événementiels, 20% pour les classiques
  if tourney.is_event = true then
    commission_rate := 0.375;
  else
    commission_rate := 0.20;
  end if;

  commission_amount := round(pot_amount * commission_rate);
  winner_amount := pot_amount - commission_amount;

  -- Créditer le gagnant
  select id into winner_wallet_id
  from public.wallets
  where user_id = tourney.winner_id;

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
grant execute on function public.pay_tournament_winner(uuid) to authenticated;
