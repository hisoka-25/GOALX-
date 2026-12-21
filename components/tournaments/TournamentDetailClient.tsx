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

  const isEvent = tournament.is_event;
  const isCreator = tournament.created_by === currentUserId;
  const hasPlayedMatches = rounds.some(r => r.status === "COMPLETED");
  const canCancel = isCreator && !hasPlayedMatches && tournament.status !== "CANCELLED" && tournament.status !== "COMPLETED" && !isEvent;
  const isWinner = tournament.winner_id === currentUserId;

  async function handleCancel() {
    if (!confirm("⚠️ ATTENTION\n\nTu es sur le point d'ANNULER ce tournoi.\nTous les joueurs seront remboursés.\n\nClique sur OK pour confirmer ou Annuler pour garder le tournoi.")) return;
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
    <div style={{ position: "relative", zIndex: 1 }}>
      {/* ─── Neige globale ─── */}
      <div style={{
        position: "fixed",
        top: 0, left: 0, right: 0, bottom: 0,
        pointerEvents: "none",
        zIndex: 0,
        overflow: "hidden"
      }}>
        {Array.from({ length: 25 }).map((_, i) => {
          const sz = 6 + (i % 5) * 3;
          return (
            <span key={i} style={{
              position: "absolute",
              top: "-30px",
              left: `${(i * 4.1) % 100}%`,
              opacity: 0.1 + (i % 4) * 0.12,
              animation: `detailSnow${i % 3} ${8 + (i % 7)}s linear infinite`,
              animationDelay: `${(i % 8) * 1.1}s`
            }}>
              <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none">
                <g stroke="#fff" strokeWidth="1" strokeLinecap="round">
                  <line x1="12" y1="2" x2="12" y2="22" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <line x1="5" y1="5" x2="19" y2="19" />
                  <line x1="19" y1="5" x2="5" y2="19" />
                  <path d="M12 4l-2 2M12 4l2 2M12 20l-2-2M12 20l2-2M4 12l2-2M4 12l2 2M20 12l-2-2M20 12l-2 2" />
                  <circle cx="12" cy="12" r="1" fill="#fff" stroke="none" />
                </g>
              </svg>
            </span>
          );
        })}
        <style>{`
          @keyframes detailSnow0 {
            0% { transform: translateY(-30px) translateX(0px) rotate(0deg); }
            50% { transform: translateY(50vh) translateX(15px) rotate(180deg); }
            100% { transform: translateY(105vh) translateX(0px) rotate(360deg); }
          }
          @keyframes detailSnow1 {
            0% { transform: translateY(-30px) translateX(0px) rotate(0deg); }
            50% { transform: translateY(50vh) translateX(-15px) rotate(180deg); }
            100% { transform: translateY(105vh) translateX(0px) rotate(360deg); }
          }
          @keyframes detailSnow2 {
            0% { transform: translateY(-30px) translateX(0px) rotate(0deg); }
            50% { transform: translateY(50vh) translateX(10px) rotate(-180deg); }
            100% { transform: translateY(105vh) translateX(0px) rotate(-360deg); }
          }
        `}</style>
      </div>

      {/* ─── Bannière événementielle Noël ─── */}
      {isEvent && tournament.event_theme === "noel" && (
        <div style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: "16px",
          padding: "28px 24px",
          marginBottom: "20px",
          background: "radial-gradient(ellipse at 50% 0%, #1a1228 0%, #0d0815 60%, #080510 100%)",
          border: "1px solid rgba(255,215,0,0.18)",
          boxShadow: "0 0 40px rgba(255,215,0,0.08), inset 0 1px 0 rgba(255,255,255,0.05)",
          textAlign: "center"
        }}>
          {/* Halo doré pulsant */}
          <div style={{
            position: "absolute",
            top: "-60px",
            left: "50%",
            transform: "translateX(-50%)",
            width: "220px",
            height: "130px",
            background: "radial-gradient(ellipse, rgba(255,215,0,0.15) 0%, transparent 70%)",
            animation: "haloPulseDetail 4s ease-in-out infinite",
            pointerEvents: "none"
          }} />

          {/* Guirlande lumineuse */}
          <div style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "4px",
            display: "flex",
            justifyContent: "space-around",
            pointerEvents: "none"
          }}>
            {Array.from({ length: 20 }).map((_, i) => (
              <span key={i} style={{
                width: "5px",
                height: "5px",
                borderRadius: "50%",
                background: ["#FFD700", "#FF4444", "#2ECC71", "#FFD700", "#1DC3FF"][i % 5],
                boxShadow: `0 0 8px ${["#FFD700", "#FF4444", "#2ECC71", "#FFD700", "#1DC3FF"][i % 5]}`,
                opacity: 0.3,
                animation: `bulbBlinkDetail 2s ease-in-out infinite`,
                animationDelay: `${i * 0.13}s`
              }} />
            ))}
          </div>

          {/* Flocons SVG */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", overflow: "hidden" }}>
            {Array.from({ length: 16 }).map((_, i) => {
              const sz = 8 + (i % 4) * 3;
              return (
                <span key={i} style={{
                  position: "absolute",
                  top: "-30px",
                  left: `${(i * 6.3) % 100}%`,
                  opacity: 0.12 + (i % 3) * 0.14,
                  animation: `snowfallDetail ${6 + (i % 5)}s linear infinite`,
                  animationDelay: `${(i % 6) * 0.8}s`
                }}>
                  <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none">
                    <g stroke="#fff" strokeWidth="1.2" strokeLinecap="round">
                      <line x1="12" y1="2" x2="12" y2="22" />
                      <line x1="2" y1="12" x2="22" y2="12" />
                      <line x1="5" y1="5" x2="19" y2="19" />
                      <line x1="19" y1="5" x2="5" y2="19" />
                      <path d="M12 4l-2 2M12 4l2 2M12 20l-2-2M12 20l2-2M4 12l2-2M4 12l2 2M20 12l-2-2M20 12l-2 2" />
                      <circle cx="12" cy="12" r="1.2" fill="#fff" stroke="none" />
                    </g>
                  </svg>
                </span>
              );
            })}
          </div>

          {/* Étoiles scintillantes */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none" }}>
            {Array.from({ length: 10 }).map((_, i) => (
              <span key={i} style={{
                position: "absolute",
                top: `${10 + (i * 9) % 70}%`,
                left: `${5 + (i * 11) % 90}%`,
                width: "2px",
                height: "2px",
                borderRadius: "50%",
                background: "#fff",
                boxShadow: "0 0 4px #fff",
                animation: `twinkleDetail 2.5s ease-in-out infinite`,
                animationDelay: `${i * 0.35}s`
              }} />
            ))}
          </div>

          {/* Contenu */}
          <div style={{ position: "relative", zIndex: 2 }}>
            <div style={{ marginBottom: "8px", display: "flex", justifyContent: "center" }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L13.5 8L20 8.5L15 13L16.5 20L12 16.5L7.5 20L9 13L4 8.5L10.5 8L12 2Z"
                  fill="#FFD700" stroke="#FFD700" strokeWidth="0.5" strokeLinejoin="round" />
              </svg>
            </div>
            <span style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.5rem",
              fontWeight: 800,
              textTransform: "uppercase",
              background: "linear-gradient(90deg, #C9A227 0%, #FFD700 30%, #FFF4D0 50%, #FFD700 70%, #C9A227 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundSize: "200% auto",
              animation: "goldShimmerDetail 4s linear infinite",
              letterSpacing: "0.05em",
              display: "block"
            }}>
              {tournament.event_label || "Événement Noël"}
            </span>
            <div style={{
              marginTop: "10px",
              height: "1px",
              width: "140px",
              margin: "10px auto 0",
              background: "linear-gradient(90deg, transparent, rgba(255,215,0,0.4), transparent)"
            }} />
          </div>

          <style>{`
            @keyframes snowfallDetail {
              0% { transform: translateY(-30px) rotate(0deg); }
              100% { transform: translateY(220px) rotate(180deg); }
            }
            @keyframes goldShimmerDetail {
              0% { background-position: 0% center; }
              100% { background-position: 200% center; }
            }
            @keyframes haloPulseDetail {
              0%, 100% { opacity: 0.6; transform: translateX(-50%) scale(1); }
              50% { opacity: 1; transform: translateX(-50%) scale(1.15); }
            }
            @keyframes bulbBlinkDetail {
              0%, 100% { opacity: 0.2; }
              50% { opacity: 1; }
            }
            @keyframes twinkleDetail {
              0%, 100% { opacity: 0.1; transform: scale(0.5); }
              50% { opacity: 1; transform: scale(1.2); }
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
            background: isEvent && tournament.event_theme === "noel"
              ? "radial-gradient(ellipse at center, #1a1228 0%, #050308 80%)"
              : "radial-gradient(ellipse at center, #0a1525 0%, #050810 80%)",
            animation: "fadeInDetail 0.6s ease"
          }}
          onClick={() => setShowWinnerAnim(true)}
        >
          {/* Halo doré central */}
          <div style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "400px",
            height: "400px",
            background: "radial-gradient(circle, rgba(255,215,0,0.12) 0%, transparent 60%)",
            animation: "haloPulseDetail 3s ease-in-out infinite",
            pointerEvents: "none"
          }} />

          <div style={{
            textAlign: "center",
            position: "relative",
            zIndex: 2,
            animation: "championSlide 0.9s cubic-bezier(0.34, 1.56, 0.64, 1)",
            padding: "40px"
          }}>
            {/* Étoile dorée */}
            <div style={{
              marginBottom: "20px",
              animation: "trophyGlow 2s ease-in-out infinite",
              display: "flex",
              justifyContent: "center"
            }}>
              <svg width="72" height="72" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L13.5 8L20 8.5L15 13L16.5 20L12 16.5L7.5 20L9 13L4 8.5L10.5 8L12 2Z"
                  fill="#FFD700" stroke="#FFE8A0" strokeWidth="0.8" strokeLinejoin="round" />
              </svg>
            </div>

            <h1 style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(1.8rem, 5vw, 2.8rem)",
              fontWeight: 800,
              textTransform: "uppercase",
              background: "linear-gradient(90deg, #C9A227 0%, #FFD700 30%, #FFF4D0 50%, #FFD700 70%, #C9A227 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundSize: "200% auto",
              animation: "goldShimmerDetail 3s linear infinite",
              margin: "0 0 12px",
              letterSpacing: "0.03em"
            }}>
              {isEvent && tournament.event_theme === "noel" ? "Champion de Noël" : "Champion"}
            </h1>

            <div style={{
              height: "1px",
              width: "200px",
              margin: "0 auto 20px",
              background: "linear-gradient(90deg, transparent, rgba(255,215,0,0.5), transparent)"
            }} />

            <p style={{
              fontSize: "1rem",
              color: "rgba(255,255,255,0.6)",
              margin: "0 0 8px",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.1em"
            }}>
              Tu remportes
            </p>
            <p style={{
              fontSize: "clamp(2rem, 6vw, 3.2rem)",
              color: "#FFD700",
              margin: "0 0 28px",
              fontWeight: 800,
              fontFamily: "var(--font-display)",
              textShadow: "0 0 25px rgba(255,215,0,0.5)"
            }}>
              {new Intl.NumberFormat("fr-FR").format(Math.round(pot * (isEvent ? 0.625 : 0.8)))} F
            </p>

            {/* Particules dorées */}
            <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", overflow: "hidden" }}>
              {Array.from({ length: 50 }).map((_, i) => (
                <span key={i} style={{
                  position: "absolute",
                  top: "-20px",
                  left: `${(i * 2) % 100}%`,
                  width: `${4 + (i % 3) * 2}px`,
                  height: `${4 + (i % 3) * 2}px`,
                  borderRadius: i % 2 === 0 ? "50%" : "2px",
                  background: isEvent && tournament.event_theme === "noel"
                    ? ["#FFD700", "#FFD700", "#FFF4D0", "#C9A227"][i % 4]
                    : ["#FFD700", "#2ECC71", "#1DC3FF", "#FF6600"][i % 4],
                  boxShadow: `0 0 ${4 + (i % 3) * 2}px ${["#FFD700", "#FFF4D0", "#C9A227"][i % 3]}`,
                  animation: `confettiDetail ${2.5 + (i % 4)}s linear infinite`,
                  animationDelay: `${(i % 8) * 0.35}s`
                }}/>
              ))}
            </div>

            <button
              onClick={(e) => { e.stopPropagation(); setShowWinnerAnim(true); }}
              className="button"
              style={{ marginTop: "10px", position: "relative", zIndex: 3 }}
            >
              Fermer
            </button>
          </div>

          <style>{`
            @keyframes fadeInDetail {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes championSlide {
              0% { transform: translateY(60px) scale(0.8); opacity: 0; }
              60% { transform: translateY(-10px) scale(1.05); }
              100% { transform: translateY(0) scale(1); opacity: 1; }
            }
            @keyframes trophyGlow {
              0%, 100% { filter: drop-shadow(0 0 10px rgba(255,215,0,0.4)); transform: scale(1); }
              50% { filter: drop-shadow(0 0 25px rgba(255,215,0,0.7)); transform: scale(1.08); }
            }
            @keyframes confettiDetail {
              0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
              100% { transform: translateY(100vh) rotate(540deg); opacity: 0.3; }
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
                Le gagnant de la finale remporte <strong style={{ color: "var(--primary)" }}>{new Intl.NumberFormat("fr-FR").format(Math.round(pot * (isEvent ? 0.625 : 0.8)))} F</strong>.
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
