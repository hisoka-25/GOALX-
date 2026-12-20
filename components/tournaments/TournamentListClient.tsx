"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Crown, Plus, Ticket, Trophy, Users } from "lucide-react";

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
}

interface TournamentListClientProps {
  tournaments: TournamentListItem[];
  availableBalance: number;
}

const PLAYER_OPTIONS = [4, 8, 16];
const FEE_OPTIONS = [500, 1000, 2000, 5000];

export default function TournamentListClient({
  tournaments,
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
    <div>
      {/* Actions : Créer ou Rejoindre */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px",
        marginBottom: "24px"
      }}>
        {/* Créer */}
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

        {/* Rejoindre par code */}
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
      <div style={{
        display: "flex",
        gap: "8px",
        marginBottom: "20px"
      }}>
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

      {/* Liste des tournois */}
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
            <div key={t.id} style={{
              border: "1px solid var(--border)",
              borderRadius: "12px",
              padding: "16px",
              background: "rgba(14,21,48,0.72)",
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
                  <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--primary)" }}>
                    Gagnant : {new Intl.NumberFormat("fr-FR").format(Math.round(t.pot * 0.8))} F
                  </span>
                )}
              </div>

              <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 800, textTransform: "uppercase" }}>
                {t.name}
              </h3>

              {t.code && t.status === "REGISTRATION" && (
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "0.75rem",
                  color: "var(--muted)"
                }}>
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
          ))}
        </div>
      )}
    </div>
  );
}
