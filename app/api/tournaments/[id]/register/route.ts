import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: tournamentId } = await params;
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ message: "Non authentifié" }, { status: 401 });
  }

  // Vérifier le tournoi
  const { data: tournament } = await supabase
    .from("tournaments")
    .select("*")
    .eq("id", tournamentId)
    .maybeSingle();

  if (!tournament) {
    return NextResponse.json({ message: "Tournoi introuvable" }, { status: 404 });
  }

  if (tournament.status !== "REGISTRATION") {
    return NextResponse.json({ message: "Les inscriptions sont fermées" }, { status: 400 });
  }

  // Vérifier si déjà inscrit
  const { data: existing } = await supabase
    .from("tournament_players")
    .select("id")
    .eq("tournament_id", tournamentId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ message: "Déjà inscrit" }, { status: 400 });
  }

  // Compter les inscrits
  const { count } = await supabase
    .from("tournament_players")
    .select("*", { count: "exact", head: true })
    .eq("tournament_id", tournamentId);

  if ((count ?? 0) >= tournament.max_players) {
    return NextResponse.json({ message: "Tournoi complet" }, { status: 400 });
  }

  // Vérifier le solde
  const { data: wallet } = await supabase
    .from("wallets")
    .select("available_balance")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!wallet || Number(wallet.available_balance) < tournament.entry_fee) {
    return NextResponse.json({ message: "Solde insuffisant" }, { status: 400 });
  }

  const admin = createAdminClient();

  // Débiter le portefeuille
  const newBalance = Number(wallet.available_balance) - tournament.entry_fee;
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
  await admin
    .from("wallet_transactions")
    .insert({
      wallet_id: walletFull.id,
      transaction_type: "TOURNAMENT_ENTRY",
      amount: -tournament.entry_fee,
      balance_after: newBalance,
      description: `Inscription tournoi : ${tournament.name}`
    });

  // Inscrire le joueur
  const { error: insertError } = await admin
    .from("tournament_players")
    .insert({
      tournament_id: tournamentId,
      user_id: user.id
    });

  if (insertError) {
    // Recréditer en cas d'erreur
    await admin
      .from("wallets")
      .update({ available_balance: Number(wallet.available_balance) })
      .eq("user_id", user.id);
    return NextResponse.json({ message: "Erreur lors de l'inscription" }, { status: 500 });
  }

  // Si le tournoi est plein, le démarrer automatiquement
  if ((count ?? 0) + 1 >= tournament.max_players) {
    await admin.rpc("start_tournament", { tournament_uuid: tournamentId });
  }

  return NextResponse.json({ success: true });
}
