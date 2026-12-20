-- =========================================================
-- GOALX — COMMISSION TOURNOIS : 20%
-- Le gagnant reçoit 80% de la cagnotte.
-- GOALX garde 20% (commission plateforme).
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

  -- Commission 20% pour la plateforme
  commission_amount := round(pot_amount * 0.20);
  winner_amount := pot_amount - commission_amount;

  -- Créditer le gagnant (80%)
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
     'Gain tournoi : ' || tourney.name || ' (80% de ' || pot_amount || ' F)');
end;
$$;

revoke all on function public.pay_tournament_winner(uuid) from public;
-- Pas de grant public : seul l'admin appelle cette fonction.
