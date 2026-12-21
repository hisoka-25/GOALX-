"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Crown, Gift, Plus, Ticket, Trophy, Users } from "lucide-react";

interface TournamentListItem {
  id: string;
  name: string;
  status: string;
  max_players: number;
  entry_fee: number;
  player_count: number;
  registered: boolean;
  winner_name: string | null;
  pot: number;
  code: string | null;
  is_event?: boolean;
  event_theme?: string | null;
  event_label?: string | null;
}

interface TournamentListClientProps {
  tournaments: TournamentListItem[];
  eventTournaments?: TournamentListItem[];
  availableBalance: number;
}

const PLAYER_OPTIONS = [4, 8, 16];
const FEE_OPTIONS = [500, 1000, 2000, 5000];

// ─── Bannière événementielle (thème Noël) ───
function Snowflake({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <g stroke="#fff" strokeWidth="1.2" strokeLinecap="round">
        <line x1="12" y1="2" x2="12" y2="22" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <line x1="5" y1="5" x2="19" y2="19" />
        <line x1="19" y1="5" x2="5" y2="19" />
        <path d="M12 4l-2 2M12 4l2 2" />
        <path d="M12 20l-2-2M12 20l2-2" />
        <path d="M4 12l2-2M4 12l2 2" />
        <path d="M20 12l-2-2M20 12l-2 2" />
        <circle cx="12" cy="12" r="1.5" fill="#fff" stroke="none" />
      </g>
    </svg>
  );
}

function EventBanner({ label, theme }: { label: string; theme: string }) {
  if (theme === "noel") {
    return (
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
          width: "200px",
          height: "120px",
          background: "radial-gradient(ellipse, rgba(255,215,0,0.15) 0%, transparent 70%)",
          animation: "haloPulse 4s ease-in-out infinite",
          pointerEvents: "none"
        }} />

        {/* Guirlande lumineuse en haut */}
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
          {Array.from({ length: 18 }).map((_, i) => (
            <span key={i} style={{
              width: "5px",
              height: "5px",
              borderRadius: "50%",
              background: ["#FFD700", "#FF4444", "#2ECC71", "#FFD700", "#1DC3FF"][i % 5],
              boxShadow: `0 0 8px ${["#FFD700", "#FF4444", "#2ECC71", "#FFD700", "#1DC3FF"][i % 5]}`,
              opacity: 0.3,
              animation: `bulbBlink 2s ease-in-out infinite`,
              animationDelay: `${i * 0.15}s`
            }} />
          ))}
        </div>

        {/* Flocons SVG qui tombent */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", overflow: "hidden" }}>
          {Array.from({ length: 14 }).map((_, i) => {
            const sz = 8 + (i % 4) * 3;
            return (
              <span key={i} style={{
                position: "absolute",
                top: "-30px",
                left: `${(i * 7.3) % 100}%`,
                opacity: 0.15 + (i % 3) * 0.15,
                animation: `snowfallList ${6 + (i % 5)}s linear infinite`,
                animationDelay: `${(i % 6) * 0.9}s`
              }}>
                <Snowflake size={sz} />
              </span>
            );
          })}
        </div>

        {/* Étoiles scintillantes */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none" }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} style={{
              position: "absolute",
              top: `${10 + (i * 11) % 70}%`,
              left: `${5 + (i * 13) % 90}%`,
              width: "2px",
              height: "2px",
              borderRadius: "50%",
              background: "#fff",
              boxShadow: "0 0 4px #fff",
              animation: `twinkle 2.5s ease-in-out infinite`,
              animationDelay: `${i * 0.4}s`
            }} />
          ))}
        </div>

        {/* Contenu */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <div style={{ marginBottom: "6px", display: "flex", justifyContent: "center" }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L13.5 8L20 8.5L15 13L16.5 20L12 16.5L7.5 20L9 13L4 8.5L10.5 8L12 2Z"
                fill="#FFD700" stroke="#FFD700" strokeWidth="0.5" strokeLinejoin="round" />
            </svg>
          </div>
          <span style={{
            fontFamily: "var(--font-display)",
            fontSize: "1.4rem",
            fontWeight: 800,
            textTransform: "uppercase",
            background: "linear-gradient(90deg, #C9A227 0%, #FFD700 30%, #FFF4D0 50%, #FFD700 70%, #C9A227 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundSize: "200% auto",
            animation: "goldShimmer 4s linear infinite",
            letterSpacing: "0.05em",
            display: "block"
          }}>
            {label}
          </span>
          <div style={{
            marginTop: "8px",
            height: "1px",
            width: "120px",
            margin: "8px auto 0",
            background: "linear-gradient(90deg, transparent, rgba(255,215,0,0.4), transparent)"
          }} />
        </div>

        <style>{`
          @keyframes snowfallList {
            0% { transform: translateY(-30px) rotate(0deg); }
            100% { transform: translateY(200px) rotate(180deg); }
          }
          @keyframes goldShimmer {
            0% { background-position: 0% center; }
            100% { background-position: 200% center; }
          }
          @keyframes haloPulse {
            0%, 100% { opacity: 0.6; transform: translateX(-50%) scale(1); }
            50% { opacity: 1; transform: translateX(-50%) scale(1.15); }
          }
          @keyframes bulbBlink {
            0%, 100% { opacity: 0.2; }
            50% { opacity: 1; }
          }
          @keyframes twinkle {
            0%, 100% { opacity: 0.1; transform: scale(0.5); }
            50% { opacity: 1; transform: scale(1.2); }
          }
        `}</style>
      </div>
    );
  }
  // Thème par défaut
  return (
    <div style={{
      borderRadius: "14px",
      padding: "20px 24px",
      marginBottom: "20px",
      background: "linear-gradient(135deg, rgba(41,232,121,0.08), rgba(14,21,48,0.8))",
      border: "1px solid rgba(41,232,121,0.2)",
      textAlign: "center"
    }}>
      <Gift style={{ width: 28, height: 28, color: "var(--primary)", marginBottom: "6px" }} />
      <span style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", fontWeight: 800, textTransform: "uppercase", color: "var(--primary)" }}>
        {label}
      </span>
    </div>
  );
}

// ─── Carte tournoi ───
function TournamentCard({ t }: { t: TournamentListItem }) {
  const isEvent = t.is_event;

  return (
    <div style={{
      border: isEvent
        ? "1px solid rgba(255,215,0,0.3)"
        : "1px solid var(--border)",
      borderRadius: "12px",
      padding: "16px",
      background: isEvent
        ? "linear-gradient(160deg, rgba(45,10,10,0.6), rgba(14,21,48,0.72))"
        : "rgba(14,21,48,0.72)",
      display: "flex",
      flexDirection: "column",
      gap: "12px"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{
          padding: "3px 10px",
          borderRadius: "999px",
          fontSize: "0.6rem",
          fontWeight: 800,
          textTransform: "uppercase",
          background: t.status === "REGISTRATION" ? "rgba(41,232,121,0.15)" :
                      t.status === "IN_PROGRESS" ? "rgba(255,204,0,0.15)" :
                      t.status === "COMPLETED" ? "rgba(96,165,250,0.15)" : "rgba(255,82,82,0.15)",
          color: t.status === "REGISTRATION" ? "var(--primary)" :
                 t.status === "IN_PROGRESS" ? "#FFCC00" :
                 t.status === "COMPLETED" ? "#60A5FA" : "#FF5252"
        }}>
          {t.status === "REGISTRATION" ? "INSCRIPTIONS" :
           t.status === "IN_PROGRESS" ? "EN COURS" :
           t.status === "COMPLETED" ? "TERMINÉ" : "ANNULÉ"}
        </span>
        {t.status !== "CANCELLED" && (
          <span style={{
            fontSize: "0.72rem",
            fontWeight: 700,
            color: isEvent ? "#FFD700" : "var(--primary)"
          }}>
            Gagnant : {new Intl.NumberFormat("fr-FR").format(Math.round(t.pot * 0.8))} F
          </span>
        )}
      </div>

      <h3 style={{
        margin: 0,
        fontFamily: "var(--font-display)",
        fontSize: "1.2rem",
        fontWeight: 800,
        textTransform: "uppercase",
        color: isEvent ? "#FFD700" : "var(--text)"
      }}>
        {t.event_theme === "noel" && "🎄 "}
        {t.name}
      </h3>

      {t.code && t.status === "REGISTRATION" && (
        <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.75rem", color: "var(--muted)" }}>
          <Ticket style={{ width: 14, height: 14 }} />
          Code : <strong style={{ fontFamily: "var(--font-display)", letterSpacing: "0.1em", color: "var(--text)" }}>{t.code}</strong>
        </div>
      )}

      <div style={{ display: "flex", gap: "14px", fontSize: "0.78rem", color: "var(--text-soft)" }}>
        <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
          <Users style={{ width: 15, height: 15, color: "var(--primary)" }} />
          {t.player_count}/{t.max_players}
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
          Mise : {new Intl.NumberFormat("fr-FR").format(t.entry_fee)} F
        </span>
      </div>

      {t.status === "COMPLETED" && t.winner_name && (
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "8px 12px",
          border: "1px solid rgba(245,196,24,0.3)",
          borderRadius: "8px",
          background: "rgba(245,196,24,0.08)",
          fontSize: "0.75rem",
          color: "#F5C418"
        }}>
          <Crown style={{ width: 16, height: 16 }} />
          <span>Gagnant : <strong>{t.winner_name}</strong></span>
        </div>
      )}

      <a
        href={`/tournaments/${t.id}`}
        className="button"
        style={{ textAlign: "center", minHeight: "40px", fontSize: "0.78rem" }}
      >
        {t.status === "REGISTRATION" ? (t.registered ? "Inscrit ✓" : "Rejoindre") :
         t.status === "IN_PROGRESS" ? "Voir le bracket" : "Résultats"}
      </a>
    </div>
  );
}

export default function TournamentListClient({
  tournaments,
  eventTournaments = [],
  availableBalance
}: TournamentListClientProps) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [name, setName] = useState("");
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [entryFee, setEntryFee] = useState(500);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"classic" | "event">("event");

  async function handleCreate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tournaments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, max_players: maxPlayers, entry_fee: entryFee })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Erreur");
      } else {
        setSuccessCode(data.code);
        setShowCreate(false);
        router.refresh();
      }
    } catch {
      setError("Erreur de connexion");
    }
    setLoading(false);
  }

  async function handleJoin() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tournaments/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: joinCode })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Erreur");
      } else {
        setJoinCode("");
        router.push(`/tournaments/${data.tournament_id}`);
      }
    } catch {
      setError("Erreur de connexion");
    }
    setLoading(false);
  }

  return (
    <div style={{ position: "relative", zIndex: 1 }}>
      {/* ─── Neige globale sur toute la page ─── */}
      <div style={{
        position: "fixed",
        top: 0, left: 0, right: 0, bottom: 0,
        pointerEvents: "none",
        zIndex: 0,
        overflow: "hidden"
      }}>
        {Array.from({ length: 25 }).map((_, i) => {
          const sz = 6 + (i % 5) * 3;
          const drift = i % 2 === 0 ? 15 : -15;
          return (
            <span key={i} style={{
              position: "absolute",
              top: "-30px",
              left: `${(i * 4.1) % 100}%`,
              opacity: 0.1 + (i % 4) * 0.12,
              animation: `globalSnow${i % 3} ${8 + (i % 7)}s linear infinite`,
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
          @keyframes globalSnow0 {
            0% { transform: translateY(-30px) translateX(0px) rotate(0deg); }
            50% { transform: translateY(50vh) translateX(15px) rotate(180deg); }
            100% { transform: translateY(105vh) translateX(0px) rotate(360deg); }
          }
          @keyframes globalSnow1 {
            0% { transform: translateY(-30px) translateX(0px) rotate(0deg); }
            50% { transform: translateY(50vh) translateX(-15px) rotate(180deg); }
            100% { transform: translateY(105vh) translateX(0px) rotate(360deg); }
          }
          @keyframes globalSnow2 {
            0% { transform: translateY(-30px) translateX(0px) rotate(0deg); }
            50% { transform: translateY(50vh) translateX(10px) rotate(-180deg); }
            100% { transform: translateY(105vh) translateX(0px) rotate(-360deg); }
          }
        `}</style>
      </div>

      {/* Actions : Créer ou Rejoindre */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px",
        marginBottom: "24px"
      }}>
        <button
          onClick={() => setShowCreate(!showCreate)}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px",
            padding: "20px",
            border: "1px solid rgba(41,232,121,0.3)",
            borderRadius: "12px",
            background: "rgba(41,232,121,0.06)",
            cursor: "pointer",
            transition: "all 160ms ease"
          }}
        >
          <Plus style={{ width: 24, height: 24, color: "var(--primary)" }} />
          <span style={{ fontFamily: "var(--font-display)", fontSize: "0.9rem", fontWeight: 800, textTransform: "uppercase", color: "var(--primary)" }}>
            Créer un tournoi
          </span>
        </button>

        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
          padding: "20px",
          border: "1px solid var(--border)",
          borderRadius: "12px",
          background: "rgba(14,21,48,0.6)"
        }}>
          <Ticket style={{ width: 24, height: 24, color: "var(--text-soft)" }} />
          <span style={{ fontFamily: "var(--font-display)", fontSize: "0.9rem", fontWeight: 800, textTransform: "uppercase", color: "var(--text-soft)" }}>
            Rejoindre par code
          </span>
        </div>
      </div>

      {/* Zone rejoindre par code */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        <input
          type="text"
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
          placeholder="EX: AB3K9M"
          maxLength={6}
          style={{
            flex: 1,
            padding: "10px 14px",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            background: "rgba(14,21,48,0.6)",
            color: "var(--text)",
            fontFamily: "var(--font-display)",
            fontSize: "1rem",
            fontWeight: 800,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            outline: "none"
          }}
        />
        <button
          onClick={handleJoin}
          disabled={loading || joinCode.length < 4}
          className="button"
          style={{ minHeight: "44px", whiteSpace: "nowrap" }}
        >
          {loading ? "…" : "Rejoindre"}
        </button>
      </div>

      {/* Formulaire création */}
      {showCreate && (
        <div style={{
          padding: "20px",
          border: "1px solid rgba(41,232,121,0.3)",
          borderRadius: "12px",
          background: "rgba(14,21,48,0.72)",
          marginBottom: "24px",
          display: "flex",
          flexDirection: "column",
          gap: "16px"
        }}>
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-soft)", marginBottom: "6px", textTransform: "uppercase" }}>
              Nom du tournoi
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Coupe du dimanche"
              maxLength={30}
              style={{
                width: "100%",
                padding: "10px 14px",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                background: "rgba(14,21,48,0.6)",
                color: "var(--text)",
                fontSize: "0.9rem",
                outline: "none"
              }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-soft)", marginBottom: "6px", textTransform: "uppercase" }}>
              Nombre de joueurs
            </label>
            <div style={{ display: "flex", gap: "8px" }}>
              {PLAYER_OPTIONS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setMaxPlayers(n)}
                  style={{
                    flex: 1,
                    padding: "10px",
                    border: maxPlayers === n ? "2px solid var(--primary)" : "1px solid var(--border)",
                    borderRadius: "8px",
                    background: maxPlayers === n ? "rgba(41,232,121,0.12)" : "rgba(14,21,48,0.6)",
                    color: maxPlayers === n ? "var(--primary)" : "var(--text-soft)",
                    fontFamily: "var(--font-display)",
                    fontSize: "0.9rem",
                    fontWeight: 800,
                    cursor: "pointer"
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-soft)", marginBottom: "6px", textTransform: "uppercase" }}>
              Mise d'entrée (FCFA)
            </label>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {FEE_OPTIONS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setEntryFee(f)}
                  style={{
                    padding: "8px 14px",
                    border: entryFee === f ? "2px solid var(--primary)" : "1px solid var(--border)",
                    borderRadius: "8px",
                    background: entryFee === f ? "rgba(41,232,121,0.12)" : "rgba(14,21,48,0.6)",
                    color: entryFee === f ? "var(--primary)" : "var(--text-soft)",
                    fontFamily: "var(--font-display)",
                    fontSize: "0.85rem",
                    fontWeight: 800,
                    cursor: "pointer"
                  }}
                >
                  {new Intl.NumberFormat("fr-FR").format(f)}
                </button>
              ))}
            </div>
          </div>

          <div style={{ fontSize: "0.8rem", color: "var(--text-soft)" }}>
            Cagnotte : <strong style={{ color: "var(--primary)" }}>{new Intl.NumberFormat("fr-FR").format(maxPlayers * entryFee)} F</strong>
            {" • "}Le gagnant reçoit <strong style={{ color: "var(--primary)" }}>{new Intl.NumberFormat("fr-FR").format(Math.round(maxPlayers * entryFee * 0.8))} F</strong> (80%)
            {" • "}Mise : <strong>{new Intl.NumberFormat("fr-FR").format(entryFee)} F</strong>
            {" • "}Solde : <strong>{new Intl.NumberFormat("fr-FR").format(availableBalance)} F</strong>
          </div>

          <button
            onClick={handleCreate}
            disabled={loading || !name || availableBalance < entryFee}
            className="button"
            style={{ alignSelf: "flex-start" }}
          >
            {loading ? "Création…" : "Créer et s'inscrire"}
          </button>
        </div>
      )}

      {/* Code généré à partager */}
      {successCode && (
        <div style={{
          padding: "16px 20px",
          border: "2px solid rgba(41,232,121,0.4)",
          borderRadius: "12px",
          background: "rgba(41,232,121,0.08)",
          marginBottom: "20px",
          textAlign: "center"
        }}>
          <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-soft)", marginBottom: "8px" }}>
            Tournoi créé ! Partage ce code :
          </p>
          <p style={{
            margin: 0,
            fontFamily: "var(--font-display)",
            fontSize: "2rem",
            fontWeight: 800,
            letterSpacing: "0.15em",
            color: "var(--primary)"
          }}>
            {successCode}
          </p>
        </div>
      )}

      {/* Erreur */}
      {error && (
        <div className="form-message form-message--error" style={{ marginBottom: "16px" }}>
          {error}
        </div>
      )}

      {/* ─── Onglets ─── */}
      <div style={{
        display: "flex",
        gap: "0",
        marginBottom: "20px",
        borderBottom: "2px solid var(--border)"
      }}>
        <button
          onClick={() => setActiveTab("event")}
          style={{
            padding: "12px 20px",
            border: "none",
            borderBottom: activeTab === "event" ? "3px solid #FFD700" : "3px solid transparent",
            background: "transparent",
            color: activeTab === "event" ? "#FFD700" : "var(--muted)",
            fontFamily: "var(--font-display)",
            fontSize: "0.85rem",
            fontWeight: 800,
            textTransform: "uppercase",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            transition: "all 160ms ease"
          }}
        >
          <Gift style={{ width: 16, height: 16 }} />
          Événementiel
          {eventTournaments.length > 0 && (
            <span style={{
              padding: "1px 7px",
              borderRadius: "999px",
              background: "rgba(255,215,0,0.2)",
              fontSize: "0.65rem",
              color: "#FFD700"
            }}>
              {eventTournaments.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("classic")}
          style={{
            padding: "12px 20px",
            border: "none",
            borderBottom: activeTab === "classic" ? "3px solid var(--primary)" : "3px solid transparent",
            background: "transparent",
            color: activeTab === "classic" ? "var(--primary)" : "var(--muted)",
            fontFamily: "var(--font-display)",
            fontSize: "0.85rem",
            fontWeight: 800,
            textTransform: "uppercase",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            transition: "all 160ms ease"
          }}
        >
          <Trophy style={{ width: 16, height: 16 }} />
          Tournois
          {tournaments.length > 0 && (
            <span style={{
              padding: "1px 7px",
              borderRadius: "999px",
              background: "rgba(41,232,121,0.2)",
              fontSize: "0.65rem",
              color: "var(--primary)"
            }}>
              {tournaments.length}
            </span>
          )}
        </button>
      </div>

      {/* ─── Contenu onglet Événementiel ─── */}
      {activeTab === "event" && (
        <div>
          {eventTournaments.length === 0 ? (
            <div style={{
              borderRadius: "12px",
              minHeight: "200px",
              border: "1px solid rgba(255,215,0,0.15)",
              padding: "30px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(14,21,48,0.72)",
              textAlign: "center"
            }}>
              <Gift style={{ width: 40, height: 40, color: "#5a4a1a" }} />
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", fontWeight: 800, textTransform: "uppercase", margin: "16px 0 8px", color: "#FFD700" }}>
                Aucun événement
              </h2>
              <p style={{ color: "var(--muted)", fontSize: "0.8rem", maxWidth: "350px" }}>
                Les tournois événementiels apparaissent ici pendant les périodes spéciales (Noël, Ramadan, etc.).
              </p>
            </div>
          ) : (
            <div>
              {eventTournaments.map((t) => (
                <div key={t.id}>
                  {t.event_label && t.event_theme && (
                    <EventBanner label={t.event_label} theme={t.event_theme} />
                  )}
                </div>
              ))}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: "14px"
              }}>
                {eventTournaments.map((t) => (
                  <TournamentCard key={t.id} t={t} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── Contenu onglet Classique ─── */}
      {activeTab === "classic" && (
        <div>
          {tournaments.length === 0 ? (
            <div style={{
              borderRadius: "12px",
              minHeight: "200px",
              border: "1px solid var(--border)",
              padding: "30px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(14,21,48,0.72)",
              textAlign: "center"
            }}>
              <Trophy style={{ width: 40, height: 40, color: "#3a4d78" }} />
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", fontWeight: 800, textTransform: "uppercase", margin: "16px 0 8px" }}>
                Aucun tournoi
              </h2>
              <p style={{ color: "var(--muted)", fontSize: "0.8rem", maxWidth: "350px" }}>
                Crée un tournoi ou rejoins-en un avec un code !
              </p>
            </div>
          ) : (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "14px"
            }}>
              {tournaments.map((t) => (
                <TournamentCard key={t.id} t={t} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
