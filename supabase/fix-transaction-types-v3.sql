-- Supprime TOUTES les contraintes de check sur transaction_type
-- peu importe leur nom exact
do $$
declare
  constraint_name text;
begin
  for constraint_name in
    select conname
    from pg_constraint
    join pg_class on pg_class.oid = pg_constraint.conrelid
    join pg_attribute on pg_attribute.attrelid = pg_class.oid
    where pg_class.relname = 'wallet_transactions'
    and pg_attribute.attname = 'transaction_type'
    and pg_constraint.contype = 'c'
  loop
    execute 'alter table public.wallet_transactions drop constraint if exists ' || constraint_name;
  end loop;
end;
$$;

-- Vérification : ne doit rien retourner
select conname from pg_constraint
join pg_class on pg_class.oid = pg_constraint.conrelid
join pg_attribute on pg_attribute.attrelid = pg_class.oid
where pg_class.relname = 'wallet_transactions'
and pg_attribute.attname = 'transaction_type'
and pg_constraint.contype = 'c';
