import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { name, max_players, entry_fee } = body;

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ message: "Non authentifié" }, { status: 401 });
  }

  // Validations
  if (!name || name.trim().length < 2) {
    return NextResponse.json({ message: "Nom du tournoi trop court" }, { status: 400 });
  }
  if (![4, 8, 16].includes(max_players)) {
    return NextResponse.json({ message: "Nombre de joueurs invalide" }, { status: 400 });
  }
  if (!entry_fee || entry_fee < 500 || entry_fee % 500 !== 0) {
    return NextResponse.json({ message: "Mise invalide (minimum 500, par 500)" }, { status: 400 });
  }

  // Vérifier le solde
  const { data: wallet } = await supabase
    .from("wallets")
    .select("available_balance")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!wallet || Number(wallet.available_balance) < entry_fee) {
    return NextResponse.json({ message: "Solde insuffisant" }, { status: 400 });
  }

  // Créer le tournoi via RPC
  const { data: tournamentId, error: createError } = await supabase
    .rpc("create_tournament", {
      p_name: name.trim(),
      p_max_players: max_players,
      p_entry_fee: entry_fee,
      p_creator_id: user.id
    });

  if (createError || !tournamentId) {
    return NextResponse.json({ message: "Erreur lors de la création" }, { status: 500 });
  }

  const admin = createAdminClient();

  // Débiter le portefeuille
  const newBalance = Number(wallet.available_balance) - entry_fee;
  const { data: walletFull, error: walletError } = await admin
    .from("wallets")
    .update({ available_balance: newBalance })
    .eq("user_id", user.id)
    .select("id")
    .single();

  if (walletError) {
    return NextResponse.json({ message: "Erreur lors du débit" }, { status: 500 });
  }

  // Transaction
  await admin.from("wallet_transactions").insert({
    wallet_id: walletFull.id,
    transaction_type: "TOURNAMENT_ENTRY",
    amount: -entry_fee,
    balance_after: newBalance,
    description: `Création tournoi : ${name}`
  });

  // Inscrire le créateur automatiquement
  const { error: joinError } = await admin
    .from("tournament_players")
    .insert({
      tournament_id: tournamentId,
      user_id: user.id
    });

  if (joinError) {
    // Recréditer
    await admin.from("wallets")
      .update({ available_balance: Number(wallet.available_balance) })
      .eq("user_id", user.id);
    return NextResponse.json({ message: "Erreur lors de l'inscription" }, { status: 500 });
  }

  // Récupérer le code
  const { data: tournament } = await admin
    .from("tournaments")
    .select("code")
    .eq("id", tournamentId)
    .single();

  return NextResponse.json({
    success: true,
    tournament_id: tournamentId,
    code: tournament?.code
  });
}
