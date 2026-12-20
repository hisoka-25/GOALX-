import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: tournamentId } = await params;
  const body = await request.json().catch(() => ({}));
  const { round_id } = body;

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ message: "Non authentifié" }, { status: 401 });
  }

  // Récupérer le tournoi
  const { data: tournament } = await supabase
    .from("tournaments")
    .select("*")
    .eq("id", tournamentId)
    .maybeSingle();

  if (!tournament) {
    return NextResponse.json({ message: "Tournoi introuvable" }, { status: 404 });
  }

  if (tournament.status !== "IN_PROGRESS") {
    return NextResponse.json({ message: "Le tournoi n'est pas en cours" }, { status: 400 });
  }

  // Récupérer le round
  const { data: round } = await supabase
    .from("tournament_rounds")
    .select("*")
    .eq(round_id ? "id" : "tournament_id", round_id || tournamentId)
    .maybeSingle();

  // Si pas de round_id fourni, trouver le round où le joueur participe et qui est READY
  let targetRound = round;
  if (!round_id || !targetRound) {
    const { data: readyRounds } = await supabase
      .from("tournament_rounds")
      .select("*")
      .eq("tournament_id", tournamentId)
      .eq("status", "READY")
      .or(`player1_id.eq.${user.id},player2_id.eq.${user.id}`)
      .order("round_number", { ascending: true })
      .limit(1);

    targetRound = readyRounds?.[0];
  }

  if (!targetRound) {
    return NextResponse.json({ message: "Aucun match prêt à jouer pour toi" }, { status: 400 });
  }

  if (targetRound.status !== "READY") {
    return NextResponse.json({ message: "Ce match n'est pas prêt" }, { status: 400 });
  }

  // Vérifier que le joueur est dans ce match
  if (targetRound.player1_id !== user.id && targetRound.player2_id !== user.id) {
    return NextResponse.json({ message: "Tu n'es pas dans ce match" }, { status: 403 });
  }

  // Vérifier qu'un match n'existe pas déjà
  if (targetRound.match_id) {
    return NextResponse.json({ match_id: targetRound.match_id });
  }

  // Récupérer les infos des joueurs pour le match
  const playerIds = [targetRound.player1_id, targetRound.player2_id].filter(Boolean);
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, game_mode, division")
    .in("id", playerIds);

  const p1 = profiles?.find((p: any) => p.id === targetRound.player1_id);
  const p2 = profiles?.find((p: any) => p.id === targetRound.player2_id);

  if (!p1 || !p2) {
    return NextResponse.json({ message: "Profil(s) introuvable(s)" }, { status: 400 });
  }

  const admin = createAdminClient();

  // Créer le match de tournoi via RPC
  const { data: matchId, error: matchError } = await admin.rpc("create_tournament_match", {
    p_tournament_id: tournamentId,
    p_round_id: targetRound.id,
    p_player1_id: targetRound.player1_id,
    p_player2_id: targetRound.player2_id,
    p_game_mode: p1.game_mode || "MOBILE",
    p_division: p1.division || 4
  });

  if (matchError || !matchId) {
    return NextResponse.json({ message: "Erreur lors de la création du match" }, { status: 500 });
  }

  // Définir le deadline à 15 minutes
  const deadline = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  await admin
    .from("matches")
    .update({ evidence_deadline: deadline })
    .eq("id", matchId);

  return NextResponse.json({ match_id: matchId });
}
