import type { Metadata } from "next";

import Link from "next/link";
import { redirect } from "next/navigation";

import { ArrowLeft } from "lucide-react";

import TournamentListClient from "@/components/tournaments/TournamentListClient";
import { createClient } from "@/lib/supabase/server";

import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Tournois",
  description: "Crée ou rejoins un tournoi GOALX."
};

export default async function TournamentsPage() {
  const supabase = await createClient();

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    redirect("/login?redirect=%2Ftournaments");
  }

  // Tournois classiques (non-événementiels)
  const { data: classicTournaments } = await supabase
    .from("tournaments")
    .select("*")
    .eq("is_event", false)
    .in("status", ["REGISTRATION", "IN_PROGRESS"])
    .order("created_at", { ascending: false });

  // Tournois événementiels
  const { data: eventTournaments } = await supabase
    .from("tournaments")
    .select("*")
    .eq("is_event", true)
    .in("status", ["REGISTRATION", "IN_PROGRESS"])
    .order("created_at", { ascending: false });

  const { data: wallet } = await supabase
    .from("wallets")
    .select("available_balance")
    .eq("user_id", user.id)
    .maybeSingle();

  async function enrichTournaments(tournaments: any[]) {
    const list = tournaments ?? [];
    return Promise.all(
      list.map(async (t) => {
        const { count } = await supabase
          .from("tournament_players")
          .select("*", { count: "exact", head: true })
          .eq("tournament_id", t.id);

        const { data: myEntry } = await supabase
          .from("tournament_players")
          .select("id")
          .eq("tournament_id", t.id)
          .eq("user_id", user!.id)
          .maybeSingle();

        let winnerName: string | null = null;
        if (t.status === "COMPLETED" && t.winner_id) {
          const { data: winnerProfile } = await supabase
            .from("profiles")
            .select("username")
            .eq("id", t.winner_id)
            .maybeSingle();
          winnerName = winnerProfile?.username ?? null;
        }

        return {
          id: t.id,
          name: t.name,
          status: t.status,
          max_players: t.max_players,
          entry_fee: t.entry_fee,
          player_count: count ?? 0,
          registered: !!myEntry,
          winner_name: winnerName,
          pot: (count ?? 0) * t.entry_fee,
          code: t.code,
          is_event: t.is_event ?? false,
          event_theme: t.event_theme ?? null,
          event_label: t.event_label ?? null,
        };
      })
    );
  }

  const classicData = await enrichTournaments(classicTournaments ?? []);
  const eventData = await enrichTournaments(eventTournaments ?? []);

  return (
    <div className={styles.page}>
      <div className={styles.pageBg} />
      <div className={styles.pageOverlay} />

      <Link href="/dashboard" className="backArrow">
        <ArrowLeft />
      </Link>

      <header className={styles.heading}>
        <span className="eyebrow">Compétition</span>
        <h1>
          TOURNOIS <em>GOALX.</em>
        </h1>
        <p>
          Crée un tournoi et partage le code, ou rejoins-en un avec un code.
          Élimination directe — le gagnant prend la cagnotte.
        </p>
      </header>

      <TournamentListClient
        tournaments={classicData}
        eventTournaments={eventData}
        availableBalance={wallet ? Number(wallet.available_balance) : 0}
      />
    </div>
  );
}
