import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { code } = body;

  if (!code || code.trim().length < 4) {
    return NextResponse.json({ message: "Code invalide" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ message: "Non authentifié" }, { status: 401 });
  }

  // Trouver le tournoi par son code
  const { data: tournament } = await supabase
    .from("tournaments")
    .select("*")
    .eq("code", code.trim().toUpperCase())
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
    .eq("tournament_id", tournament.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ message: "Déjà inscrit" }, { status: 400 });
  }

  // Compter les inscrits
  const { count } = await supabase
    .from("tournament_players")
    .select("*", { count: "exact", head: true })
    .eq("tournament_id", tournament.id);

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

  // Débiter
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
  await admin.from("wallet_transactions").insert({
    wallet_id: walletFull.id,
    transaction_type: "TOURNAMENT_ENTRY",
    amount: -tournament.entry_fee,
    balance_after: newBalance,
    description: `Inscription tournoi : ${tournament.name}`
  });

  // Inscrire
  const { error: insertError } = await admin
    .from("tournament_players")
    .insert({
      tournament_id: tournament.id,
      user_id: user.id
    });

  if (insertError) {
    await admin.from("wallets")
      .update({ available_balance: Number(wallet.available_balance) })
      .eq("user_id", user.id);
    return NextResponse.json({ message: "Erreur lors de l'inscription" }, { status: 500 });
  }

  // Si plein, démarrer automatiquement
  if ((count ?? 0) + 1 >= tournament.max_players) {
    await admin.rpc("start_tournament", { tournament_uuid: tournament.id });
  }

  return NextResponse.json({
    success: true,
    tournament_id: tournament.id
  });
}
