-- =========================================================
-- GOALX — FIX: supprimer la contrainte sur transaction_type
-- La contrainte empêchait l'inscription aux tournois car
-- des transactions existantes utilisent des types non listés.
-- Solution : supprimer la contrainte (la colonne reste text).
-- =========================================================

-- Supprimer toutes les contraintes de check sur transaction_type
alter table public.wallet_transactions drop constraint if exists wallet_transactions_transaction_type_check;
alter table public.wallet_transactions drop constraint if exists transactions_type_check;
alter table public.wallet_transactions drop constraint if exists transaction_type_check;

-- Ne PAS recréer de contrainte — la colonne accepte tous les types
