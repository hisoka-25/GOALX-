import type { Metadata } from "next";

import Link from "next/link";
import { redirect } from "next/navigation";

import { ArrowLeft, Trophy } from "lucide-react";

import TournamentDetailClient from "@/components/tournaments/TournamentDetailClient";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Tournoi",
  description: "Détails du tournoi GOALX."
};

export default async function TournamentDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    redirect("/login");
  }

  const { data: tournament } = await supabase
    .from("tournaments")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!tournament) {
    notFound();
  }

  // Participants
  const { data: rawParticipants } = await supabase
    .from("tournament_players")
    .select(`
      user_id,
      seed,
      eliminated,
      profiles!inner(username)
    `)
    .eq("tournament_id", id);

  const participants = (rawParticipants ?? []).map((p: any) => ({
    user_id: p.user_id,
    username: p.profiles?.username ?? "Joueur",
    seed: p.seed,
    eliminated: p.eliminated
  }));

  const playerCount = participants.length;

  // Inscription du joueur
  const { data: myEntry } = await supabase
    .from("tournament_players")
    .select("id")
    .eq("tournament_id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  // Solde
  const { data: wallet } = await supabase
    .from("wallets")
    .select("available_balance")
    .eq("user_id", user.id)
    .maybeSingle();

  // Rounds du bracket
  const { data: rawRounds } = await supabase
    .from("tournament_rounds")
    .select("*")
    .eq("tournament_id", id)
    .order("round_number", { ascending: true })
    .order("match_number", { ascending: true });

  // Noms des joueurs pour les rounds
  const allPlayerIds = new Set<string>();
  (rawRounds ?? []).forEach((r: any) => {
    if (r.player1_id) allPlayerIds.add(r.player1_id);
    if (r.player2_id) allPlayerIds.add(r.player2_id);
    if (r.winner_id) allPlayerIds.add(r.winner_id);
  });

  const playerNames: Record<string, string> = {};
  if (allPlayerIds.size > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, username")
      .in("id", Array.from(allPlayerIds));
    (profiles ?? []).forEach((p: any) => {
      playerNames[p.id] = p.username;
    });
  }

  const rounds = (rawRounds ?? []).map((r: any) => ({
    id: r.id,
    round_number: r.round_number,
    match_number: r.match_number,
    player1_id: r.player1_id,
    player2_id: r.player2_id,
    winner_id: r.winner_id,
    status: r.status,
    match_id: r.match_id,
    player1_name: r.player1_id ? (playerNames[r.player1_id] ?? "—") : null,
    player2_name: r.player2_id ? (playerNames[r.player2_id] ?? "—") : null,
    winner_name: r.winner_id ? (playerNames[r.winner_id] ?? null) : null
  }));

  return (
    <div className="page-container" style={{ position: "relative", zIndex: 1 }}>
      <div style={{
        position: "fixed",
        top: 0, left: 0, right: 0, bottom: 0,
        zIndex: 0,
        backgroundImage: "url(/tournament-bg.jpeg)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        opacity: 0.12
      }} />
      <div style={{
        position: "fixed",
        top: 0, left: 0, right: 0, bottom: 0,
        zIndex: 0,
        background: "linear-gradient(180deg, rgba(5,8,16,0.88) 0%, rgba(8,12,24,0.82) 100%)"
      }} />

      <Link href="/tournaments" className="backArrow" style={{ marginBottom: "20px", display: "inline-flex" }}>
        <ArrowLeft />
      </Link>

      <TournamentDetailClient
        tournament={{
          id: tournament.id,
          name: tournament.name,
          status: tournament.status,
          max_players: tournament.max_players,
          entry_fee: tournament.entry_fee,
          current_round: tournament.current_round,
          code: tournament.code,
          created_by: tournament.created_by,
          is_event: tournament.is_event ?? false,
          event_theme: tournament.event_theme ?? null,
          event_label: tournament.event_label ?? null,
          winner_id: tournament.winner_id ?? null,
        }}
        playerCount={playerCount}
        currentUserId={user.id}
        registered={!!myEntry}
        availableBalance={wallet ? Number(wallet.available_balance) : 0}
        participants={participants}
        rounds={rounds}
      />
    </div>
  );
}

function notFound() {
  redirect("/tournaments");
}
