"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Crown, Swords, Trophy, Users } from "lucide-react";

interface TournamentDetailClientProps {
  tournament: {
    id: string;
    name: string;
    status: string;
    max_players: number;
    entry_fee: number;
    current_round: number;
    code?: string | null;
    created_by?: string | null;
    is_event?: boolean;
    event_theme?: string | null;
    event_label?: string | null;
    winner_id?: string | null;
  };
  playerCount: number;
  registered: boolean;
  availableBalance: number;
  participants: { user_id: string; username: string; seed: number | null; eliminated: boolean }[];
  rounds: {
    id: string;
    round_number: number;
    match_number: number;
    player1_id: string | null;
    player2_id: string | null;
    winner_id: string | null;
    status: string;
    match_id: string | null;
    player1_name: string | null;
    player2_name: string | null;
    winner_name: string | null;
  }[];
  currentUserId?: string;
}

export default function TournamentDetailClient({
  tournament,
  playerCount,
  registered: initialRegistered,
  availableBalance,
  participants,
  rounds,
  currentUserId
}: TournamentDetailClientProps) {
  const router = useRouter();
  const [registered, setRegistered] = useState(initialRegistered);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [startingMatch, setStartingMatch] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [showWinnerAnim, setShowWinnerAnim] = useState(false);

  const isCreator = tournament.created_by === currentUserId;
  const hasPlayedMatches = rounds.some(r => r.status === "COMPLETED");
  const canCancel = isCreator && !hasPlayedMatches && tournament.status !== "CANCELLED" && tournament.status !== "COMPLETED";
  const isEvent = tournament.is_event;
  const isWinner = tournament.winner_id === currentUserId;

  async function handleCancel() {
    if (!confirm("Annuler ce tournoi ? Tous les joueurs seront remboursés.")) return;
    setCancelling(true);
    setError(null);
    try {
      const res = await fetch(`/api/tournaments/${tournament.id}/cancel`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Erreur");
      } else {
        router.push("/tournaments");
      }
    } catch {
      setError("Erreur de connexion");
    }
    setCancelling(false);
  }

  async function handleStartMatch(roundId: string) {
    setStartingMatch(roundId);
    setError(null);
    try {
      const res = await fetch(`/api/tournaments/${tournament.id}/start-match`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ round_id: roundId })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Erreur");
      } else if (data.match_id) {
        router.push(`/matches/${data.match_id}`);
      }
    } catch {
      setError("Erreur de connexion");
    }
    setStartingMatch(null);
  }

  const totalRounds = tournament.max_players === 4 ? 2 : tournament.max_players === 8 ? 3 : 4;
  const roundLabels = tournament.max_players === 16
    ? ["8èmes", "Quarts", "Demi-finales", "Finale"]
    : tournament.max_players === 8
    ? ["Quarts", "Demi-finales", "Finale"]
    : ["Demi-finales", "Finale"];

  const pot = playerCount * tournament.entry_fee;
  const canRegister = tournament.status === "REGISTRATION" && !registered && availableBalance >= tournament.entry_fee;

  async function handleRegister() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/tournaments/${tournament.id}/register`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Erreur lors de l'inscription");
      } else {
        setRegistered(true);
        router.refresh();
      }
    } catch {
      setError("Erreur de connexion");
    }
    setLoading(false);
  }

  return (
    <div>
      {/* ─── Bannière événementielle ─── */}
      {isEvent && tournament.event_theme === "noel" && (
        <div style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: "14px",
          padding: "24px",
          marginBottom: "20px",
          background: "linear-gradient(135deg, #1a0a0a 0%, #2d0a0a 40%, #0a1a0a 100%)",
          border: "1px solid rgba(255,215,0,0.25)",
          textAlign: "center"
        }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", overflow: "hidden" }}>
            {Array.from({ length: 15 }).map((_, i) => (
              <span key={i} style={{
                position: "absolute",
                top: "-20px",
                left: `${(i * 7) % 100}%`,
                fontSize: `${8 + (i % 3) * 4}px`,
                opacity: 0.5,
                color: "#fff",
                animation: `snowfall ${3 + (i % 4)}s linear infinite`,
                animationDelay: `${(i % 5) * 0.8}s`
              }}>❄</span>
            ))}
          </div>
          <div style={{ position: "relative", zIndex: 1 }}>
            <span style={{ fontSize: "2.5rem", display: "block" }}>🎄</span>
            <span style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.5rem",
              fontWeight: 800,
              textTransform: "uppercase",
              background: "linear-gradient(90deg, #FFD700, #FF4444, #2ECC71, #FFD700)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundSize: "200% auto",
              animation: "shimmer 3s linear infinite"
            }}>
              {tournament.event_label || "Événement Noël"}
            </span>
          </div>
          <style>{`
            @keyframes snowfall {
              0% { transform: translateY(-20px) rotate(0deg); }
              100% { transform: translateY(200px) rotate(360deg); }
            }
            @keyframes shimmer {
              0% { background-position: 0% center; }
              100% { background-position: 200% center; }
            }
          `}</style>
        </div>
      )}

      {/* ─── Animation gagnant ─── */}
      {tournament.status === "COMPLETED" && isWinner && !showWinnerAnim && (
        <div
          style={{
            position: "fixed",
            top: 0, left: 0, right: 0, bottom: 0,
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.85)",
            animation: "fadeIn 0.5s ease"
          }}
          onClick={() => setShowWinnerAnim(true)}
        >
          <div style={{
            textAlign: "center",
            animation: "bounceIn 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
            padding: "40px"
          }}>
            <div style={{ fontSize: "4rem", marginBottom: "16px" }}>
              {isEvent && tournament.event_theme === "noel" ? "🏆🎄" : "🏆"}
            </div>
            <h1 style={{
              fontFamily: "var(--font-display)",
              fontSize: "2.5rem",
              fontWeight: 800,
              textTransform: "uppercase",
              color: "#FFD700",
              margin: "0 0 8px",
              textShadow: "0 0 30px rgba(255,215,0,0.6)"
            }}>
              {isEvent && tournament.event_theme === "noel" ? "Champion de Noël !" : "Champion !"}
            </h1>
            <p style={{
              fontSize: "1.3rem",
              color: "#fff",
              margin: "8px 0 20px",
              fontWeight: 700
            }}>
              Tu remportes <span style={{ color: "#FFD700", fontSize: "1.8rem" }}>{new Intl.NumberFormat("fr-FR").format(Math.round(pot * 0.8))} F</span>
            </p>
            <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", overflow: "hidden" }}>
              {Array.from({ length: 40 }).map((_, i) => (
                <span key={i} style={{
                  position: "absolute",
                  top: "-20px",
                  left: `${(i * 2.5) % 100}%`,
                  width: "8px",
                  height: "8px",
                  borderRadius: "2px",
                  background: ["#FFD700", "#FF4444", "#2ECC71", "#1DC3FF", "#FF6600"][i % 5],
                  animation: `confetti ${2 + (i % 3)}s linear infinite`,
                  animationDelay: `${(i % 7) * 0.4}s`
                }}/>
              ))}
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); setShowWinnerAnim(true); }}
              className="button"
              style={{ marginTop: "20px" }}
            >
              Fermer
            </button>
          </div>
          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes bounceIn {
              0% { transform: scale(0.3); opacity: 0; }
              50% { transform: scale(1.05); }
              70% { transform: scale(0.9); }
              100% { transform: scale(1); opacity: 1; }
            }
            @keyframes confetti {
              0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
              100% { transform: translateY(100vh) rotate(720deg); opacity: 0.5; }
            }
          `}</style>
        </div>
      )}

      <header className="mb-6">
        <span className="eyebrow">
          <Trophy /> {isEvent ? "Événement" : "Tournoi"}
        </span>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 800, fontStyle: "italic", textTransform: "uppercase", margin: "12px 0" }}>
          {tournament.name}
        </h1>
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.82rem", color: "var(--text-soft)" }}>
            <Users /> {playerCount} / {tournament.max_players}
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.82rem", color: "var(--text-soft)" }}>
            <Swords /> Entrée : {new Intl.NumberFormat("fr-FR").format(tournament.entry_fee)} F
          </span>
          {tournament.status !== "CANCELLED" && (
            <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--primary)" }}>
              Cagnotte : {new Intl.NumberFormat("fr-FR").format(pot)} F
            </span>
          )}
        </div>
      </header>

      {/* Bannière annulé */}
      {tournament.status === "CANCELLED" && (
        <div style={{
          padding: "16px 20px",
          border: "1px solid rgba(255,82,82,0.3)",
          borderRadius: "12px",
          background: "rgba(255,82,82,0.08)",
          marginBottom: "20px",
          textAlign: "center",
          color: "#FF5252",
          fontSize: "0.9rem",
          fontWeight: 800,
          textTransform: "uppercase"
        }}>
          ❌ Ce tournoi a été annulé. Les mises ont été remboursées.
        </div>
      )}

      {/* Code à partager */}
      {tournament.code && tournament.status === "REGISTRATION" && (
        <div style={{
          padding: "16px 20px",
          border: "2px solid rgba(41,232,121,0.4)",
          borderRadius: "12px",
          background: "rgba(41,232,121,0.08)",
          marginBottom: "20px",
          textAlign: "center"
        }}>
          <p style={{ margin: 0, fontSize: "0.78rem", color: "var(--text-soft)", marginBottom: "6px" }}>
            Partage ce code pour inviter des joueurs :
          </p>
          <p style={{
            margin: 0,
            fontFamily: "var(--font-display)",
            fontSize: "1.8rem",
            fontWeight: 800,
            letterSpacing: "0.15em",
            color: "var(--primary)"
          }}>
            {tournament.code}
          </p>
        </div>
      )}

      {error && (
        <div className="form-message form-message--error" style={{ marginBottom: "16px" }}>
          {error}
        </div>
      )}

      {/* Bouton annuler pour le créateur */}
      {canCancel && (
        <div style={{ marginBottom: "20px" }}>
          <button
            onClick={handleCancel}
            disabled={cancelling}
            style={{
              padding: "10px 20px",
              border: "1px solid rgba(255,82,82,0.4)",
              borderRadius: "8px",
              background: "rgba(255,82,82,0.08)",
              color: "#FF5252",
              fontSize: "0.78rem",
              fontWeight: 700,
              cursor: "pointer",
              textTransform: "uppercase",
              transition: "all 160ms ease"
            }}
          >
            {cancelling ? "Annulation…" : "Annuler le tournoi"}
          </button>
        </div>
      )}

      {isCreator && hasPlayedMatches && tournament.status !== "COMPLETED" && tournament.status !== "CANCELLED" && (
        <div style={{
          padding: "10px 14px",
          border: "1px solid var(--border)",
          borderRadius: "8px",
          background: "rgba(14,21,48,0.6)",
          marginBottom: "20px",
          fontSize: "0.78rem",
          color: "var(--muted)"
        }}>
          ⚠️ L'annulation n'est plus possible : des matchs ont déjà été joués.
        </div>
      )}

      {tournament.status === "REGISTRATION" && (
        <div style={{
          padding: "20px",
          border: "1px solid var(--border)",
          borderRadius: "12px",
          background: "rgba(14, 21, 48, 0.72)",
          marginBottom: "24px"
        }}>
          {registered ? (
            <p style={{ margin: 0, color: "var(--primary)", fontSize: "0.85rem", fontWeight: 600 }}>
              ✓ Tu es inscrit ! En attente des autres joueurs ({playerCount}/{tournament.max_players})
            </p>
          ) : availableBalance < tournament.entry_fee ? (
            <p style={{ margin: 0, color: "var(--warning)", fontSize: "0.85rem" }}>
              Solde insuffisant. Il te faut {new Intl.NumberFormat("fr-FR").format(tournament.entry_fee)} F pour participer.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-soft)" }}>
                Paie {new Intl.NumberFormat("fr-FR").format(tournament.entry_fee)} F pour entrer.
                Le gagnant de la finale remporte <strong style={{ color: "var(--primary)" }}>{new Intl.NumberFormat("fr-FR").format(Math.round(pot * 0.8))} F</strong> (80% de la cagnotte, 20% commission GOALX).
              </p>
              <button onClick={handleRegister} disabled={loading} className="button" style={{ alignSelf: "flex-start" }}>
                {loading ? "Inscription…" : "S'inscrire au tournoi"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Bracket */}
      {tournament.status !== "REGISTRATION" && rounds.length > 0 && (
        <div style={{ overflowX: "auto", paddingBottom: "16px" }}>
          <div style={{ display: "flex", gap: "40px", minWidth: "fit-content" }}>
            {Array.from({ length: totalRounds }, (_, roundIdx) => {
              const roundMatches = rounds.filter(r => r.round_number === roundIdx).sort((a, b) => a.match_number - b.match_number);
              if (roundMatches.length === 0) return null;
              return (
                <div key={roundIdx} style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: "220px" }}>
                  <h3 style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "0.8rem",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    color: "var(--primary)",
                    margin: "0 0 4px",
                    letterSpacing: "0.06em"
                  }}>
                    {roundLabels[roundIdx]}
                  </h3>
                  {roundMatches.map((m) => (
                    <div key={m.id} style={{
                      border: `1px solid ${m.status === "COMPLETED" ? "rgba(41,232,121,0.3)" : "var(--border)"}`,
                      borderRadius: "10px",
                      padding: "12px 14px",
                      background: m.status === "COMPLETED" ? "rgba(41,232,121,0.06)" : "rgba(14,21,48,0.6)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px"
                    }}>
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                        fontSize: "0.78rem",
                        fontWeight: m.winner_id === m.player1_id ? 800 : 400,
                        color: m.winner_id === m.player1_id ? "var(--primary)" : "var(--text-soft)"
                      }}>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {m.player1_name || "—"}
                        </span>
                        {m.winner_id === m.player1_id && <Crown style={{ width: 14, height: 14, color: "#F5C418" }} />}
                      </div>
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                        fontSize: "0.78rem",
                        fontWeight: m.winner_id === m.player2_id ? 800 : 400,
                        color: m.winner_id === m.player2_id ? "var(--primary)" : "var(--text-soft)"
                      }}>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {m.player2_name || "—"}
                        </span>
                        {m.winner_id === m.player2_id && <Crown style={{ width: 14, height: 14, color: "#F5C418" }} />}
                      </div>
                      {m.status === "READY" && (
                        <button
                          onClick={() => handleStartMatch(m.id)}
                          disabled={startingMatch === m.id}
                          className="button"
                          style={{ minHeight: "34px", fontSize: "0.68rem", marginTop: "4px" }}
                        >
                          {startingMatch === m.id ? "Création…" : "Jouer le match"}
                        </button>
                      )}
                      {m.status === "IN_PROGRESS" && m.match_id && (
                        <Link
                          href={`/matches/${m.match_id}`}
                          className="button"
                          style={{ minHeight: "34px", fontSize: "0.68rem", marginTop: "4px", textAlign: "center" }}
                        >
                          Voir le match
                        </Link>
                      )}
                      {m.status === "IN_PROGRESS" && !m.match_id && (
                        <span style={{ fontSize: "0.6rem", color: "#FFCC00", fontWeight: 700, textTransform: "uppercase" }}>
                          En cours
                        </span>
                      )}
                      {m.status === "PENDING" && (
                        <span style={{ fontSize: "0.6rem", color: "var(--muted)", fontWeight: 700 }}>
                          En attente
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Participants */}
      {tournament.status === "REGISTRATION" && participants.length > 0 && (
        <div style={{ marginTop: "24px" }}>
          <h3 style={{
            fontFamily: "var(--font-display)",
            fontSize: "0.85rem",
            fontWeight: 800,
            textTransform: "uppercase",
            color: "var(--text)",
            margin: "0 0 12px"
          }}>
            Participants ({participants.length})
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {participants.map((p) => (
              <span key={p.user_id} style={{
                padding: "5px 12px",
                border: "1px solid var(--border)",
                borderRadius: "999px",
                fontSize: "0.72rem",
                fontWeight: 600,
                color: "var(--text-soft)"
              }}>
                {p.username}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
