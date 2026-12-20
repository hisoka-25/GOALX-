import type { Metadata } from "next";

import Link from "next/link";
import { redirect } from "next/navigation";

import {
  ArrowLeft,
  Crown,
  Swords,
  Trophy,
  Users
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Tournois",
  description: "Participe aux tournois GOALX et remporte la cagnotte."
};

type Tournament = {
  id: string;
  name: string;
  status: string;
  max_players: number;
  entry_fee: number;
  current_round: number;
  winner_id: string | null;
  created_at: string;
};

export default async function TournamentsPage() {
  const supabase = await createClient();

  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  const { data: tournaments } = await supabase
    .from("tournaments")
    .select("*")
    .order("created_at", { ascending: false })
    .returns<Tournament[]>();

  // Comer les participants par tournoi
  const tournamentsWithCount = await Promise.all(
    (tournaments ?? []).map(async (t) => {
      const { count } = await supabase
        .from("tournament_players")
        .select("*", { count: "exact", head: true })
        .eq("tournament_id", t.id);

      // Vérifier si le joueur est déjà inscrit
      const { data: myEntry } = await supabase
        .from("tournament_players")
        .select("id")
        .eq("tournament_id", t.id)
        .eq("user_id", user.id)
        .maybeSingle();

      // Si terminé, récupérer le gagnant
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
        ...t,
        player_count: count ?? 0,
        registered: !!myEntry,
        winner_name: winnerName,
        pot: (count ?? 0) * t.entry_fee
      };
    })
  );

  return (
    <div className={styles.page}>
      <Link href="/dashboard" className="backArrow">
        <ArrowLeft />
      </Link>

      <header className={styles.heading}>
        <span className="eyebrow">
          <Trophy /> Compétition
        </span>
        <h1>
          TOURNOIS{" "}
          <em>GOALX.</em>
        </h1>
        <p>
          Affronte plusieurs joueurs en élimination directe.
          Le gagnant de la finale remporte toute la cagnotte.
        </p>
      </header>

      {tournamentsWithCount.length === 0 ? (
        <div className={styles.emptyState}>
          <Swords />
          <h2>Aucun tournoi pour le moment</h2>
          <p>
            Les tournois sont organisés régulièrement.
            Reviens vite pour participer au prochain !
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {tournamentsWithCount.map((t) => (
            <article key={t.id} className={styles.card}>
              <div className={styles.cardTop}>
                <span className={
                  t.status === "REGISTRATION" ? styles.badgeReg :
                  t.status === "IN_PROGRESS" ? styles.badgeLive :
                  t.status === "COMPLETED" ? styles.badgeDone :
                  styles.badgeCancel
                }>
                  {t.status === "REGISTRATION" && "INSCRIPTIONS"}
                  {t.status === "IN_PROGRESS" && "EN COURS"}
                  {t.status === "COMPLETED" && "TERMINÉ"}
                  {t.status === "CANCELLED" && "ANNULÉ"}
                </span>
                <span className={styles.pot}>
                  Cagnotte : {new Intl.NumberFormat("fr-FR").format(t.pot)} F
                </span>
              </div>

              <h2 className={styles.cardTitle}>{t.name}</h2>

              <div className={styles.cardInfo}>
                <div>
                  <Users />
                  <span>{t.player_count} / {t.max_players}</span>
                </div>
                <div>
                  <Swords />
                  <span>Entrée : {new Intl.NumberFormat("fr-FR").format(t.entry_fee)} F</span>
                </div>
              </div>

              {t.status === "COMPLETED" && t.winner_name && (
                <div className={styles.winnerBar}>
                  <Crown />
                  <span>Gagnant : <strong>{t.winner_name}</strong></span>
                </div>
              )}

              {t.status === "REGISTRATION" && (
                <Link
                  href={`/tournaments/${t.id}`}
                  className={`button ${t.registered ? styles.registeredBtn : ""}`}
                >
                  {t.registered ? "Inscrit ✓" : "S'inscrire"}
                </Link>
              )}

              {t.status === "IN_PROGRESS" && (
                <Link href={`/tournaments/${t.id}`} className="button">
                  Voir le bracket
                </Link>
              )}

              {t.status === "COMPLETED" && (
                <Link href={`/tournaments/${t.id}`} className="button">
                  Résultats
                </Link>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
