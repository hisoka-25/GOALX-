-- =========================================================
-- GOALX — FIX: ajouter les types de transaction tournoi
-- wallet_transactions n'acceptait pas 'TOURNAMENT_ENTRY'
-- et 'TOURNAMENT_WIN' → cause du bug "erreur inscription créateur"
-- =========================================================

alter table public.wallet_transactions drop constraint if exists wallet_transactions_transaction_type_check;

alter table public.wallet_transactions add constraint wallet_transactions_transaction_type_check
  check (
    transaction_type in (
      'WELCOME_CREDIT',
      'STAKE_RESERVED',
      'MATCH_LOSS',
      'MATCH_WIN',
      'STAKE_RETURNED',
      'REFUND',
      'WITHDRAWAL',
      'DEPOSIT',
      'TOURNAMENT_ENTRY',
      'TOURNAMENT_WIN'
    )
  );
