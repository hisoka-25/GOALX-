-- =========================================================
-- GOALX — ANNULATION TOURNOI PAR LE CRÉATEUR
-- 
-- Règles :
-- - Seul le créateur peut annuler
-- - Si aucun match n'a été joué → annulation + remboursement de tous
-- - Si au moins un match a été joué → IMPOSSIBLE d'annuler
-- - Remboursement automatique de tous les inscrits
-- =========================================================

create or replace function public.cancel_tournament(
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
  matches_played int;
  player_record record;
  player_wallet public.wallets%rowtype;
  new_balance bigint;
begin
  -- Verrouiller le tournoi
  select * into tourney
  from public.tournaments
  where id = p_tournament_id
  for update;

  if tourney.id is null then
    return json_build_object('success', false, 'message', 'Tournoi introuvable');
  end if;

  -- Vérifier que c'est le créateur
  if tourney.created_by is null or tourney.created_by <> p_user_id then
    return json_build_object('success', false, 'message', 'Seul le créateur peut annuler');
  end if;

  -- Les tournois événementiels ne peuvent pas être annulés
  if tourney.is_event = true then
    return json_build_object('success', false, 'message', 'Les tournois événementiels ne peuvent pas être annulés');
  end if;

  -- Vérifier que le tournoi n'est pas déjà annulé ou terminé
  if tourney.status in ('CANCELLED', 'COMPLETED') then
    return json_build_object('success', false, 'message', 'Tournoi déjà ' || lower(tourney.status));
  end if;

  -- Compter les matchs déjà joués (COMPLETED)
  select count(*) into matches_played
  from public.tournament_rounds
  where tournament_id = p_tournament_id
  and status = 'COMPLETED';

  -- Si au moins un match a été joué → impossible d'annuler
  if matches_played > 0 then
    return json_build_object('success', false, 'message', 'Impossible d''annuler : des matchs ont déjà été joués');
  end if;

  -- Rembourser tous les inscrits
  for player_record in
    select user_id from public.tournament_players
    where tournament_id = p_tournament_id
  loop
    -- Verrouiller le wallet de chaque joueur
    select * into player_wallet
    from public.wallets
    where user_id = player_record.user_id
    for update;

    if player_wallet.id is not null then
      new_balance := player_wallet.available_balance + tourney.entry_fee;

      update public.wallets
      set available_balance = new_balance
      where id = player_wallet.id;

      insert into public.wallet_transactions
        (wallet_id, transaction_type, amount, balance_after, description)
      values
        (player_wallet.id, 'REFUND', tourney.entry_fee, new_balance,
         'Remboursement tournoi annulé : ' || tourney.name);
    end if;
  end loop;

  -- Marquer le tournoi comme annulé
  update public.tournaments
  set status = 'CANCELLED', completed_at = now()
  where id = p_tournament_id;

  return json_build_object('success', true);
end;
$$;

revoke all on function public.cancel_tournament(uuid, uuid) from public;
grant execute on function public.cancel_tournament(uuid, uuid) to authenticated;
