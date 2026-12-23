"use client";

import { Crown, Users, Trophy } from "lucide-react";

export function NoelHeroSection() {
  return (
    <section
      className="relative z-10 overflow-hidden"
      style={{ minHeight: "420px" }}
    >
      {/* Image de fond */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <img
          src="/noel-hero.jpeg"
          alt=""
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0510]/90 via-[#0a0510]/55 to-transparent sm:via-[#0a0510]/40" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#06134D] to-transparent" />
      </div>

      {/* Guirlande lumineuse en haut */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 top-0 z-20 flex justify-around"
        style={{ height: "4px" }}
      >
        {Array.from({ length: 28 }).map((_, i) => (
          <span
            key={i}
            className="rounded-full"
            style={{
              width: "5px",
              height: "5px",
              background: ["#E63946", "#fff", "#E63946", "#fff", "#FFD700"][i % 5],
              boxShadow: `0 0 8px ${["#E63946", "#fff", "#E63946", "#fff", "#FFD700"][i % 5]}`,
              opacity: 0.3,
              animation: `noelBlink 2s ease-in-out infinite`,
              animationDelay: `${i * 0.12}s`,
            }}
          />
        ))}
      </div>

      {/* Halo rouge pulsant */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-10"
        style={{
          top: "-80px",
          left: "50%",
          transform: "translateX(-50%)",
          width: "400px",
          height: "180px",
          background: "radial-gradient(ellipse, rgba(230,57,70,0.15) 0%, transparent 70%)",
          animation: "noelHalo 4s ease-in-out infinite",
        }}
      />

      {/* Neige */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {Array.from({ length: 20 }).map((_, i) => {
          const sz = 8 + (i % 4) * 3;
          return (
            <span
              key={i}
              className="absolute"
              style={{
                top: "-30px",
                left: `${(i * 5.1) % 100}%`,
                opacity: 0.15 + (i % 3) * 0.12,
                animation: `noelSnow ${7 + (i % 5)}s linear infinite`,
                animationDelay: `${(i % 7) * 0.9}s`,
              }}
            >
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
      </div>

      {/* Contenu */}
      <div className="relative z-30 mx-auto w-full max-w-[1320px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 xl:px-10">
        <div className="max-w-[520px]">
          {/* Étoile */}
          <div className="mb-3 flex items-center gap-2">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2L13.5 8L20 8.5L15 13L16.5 20L12 16.5L7.5 20L9 13L4 8.5L10.5 8L12 2Z"
                fill="#E63946"
                stroke="#fff"
                strokeWidth="0.5"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-[0.7rem] font-extrabold uppercase tracking-[0.15em] text-[#E63946]">
              Événement spécial
            </span>
          </div>

          {/* Titre */}
          <h2
            className="font-display font-extrabold uppercase leading-[1] tracking-[0.01em] text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.8)]"
            style={{ fontSize: "clamp(2rem, 6vw, 3.2rem)" }}
          >
            COUPE DE <span className="text-[#E63946]">NOËL</span>
          </h2>

          <p className="mt-3 max-w-[420px] text-[13.5px] leading-[1.6] text-[#DCE6F7] drop-shadow-[0_1px_8px_rgba(0,0,0,0.8)] sm:text-[15px]">
            32 joueurs. Élimination directe. Le champion remporte la cagnotte.
            Inscris-toi et prouve que tu es le meilleur sur eFootball.
          </p>

          {/* Phrase choc */}
          <div
            className="mt-4 flex items-center gap-3 rounded-xl border border-[#E63946]/30 bg-[#E63946]/8 px-4 py-3 backdrop-blur-sm"
            style={{ background: "rgba(230,57,70,0.10)" }}
          >
            <span className="font-display text-[1rem] font-extrabold uppercase tracking-tight text-white sm:text-[1.1rem]">
              2 000 F pour entrer.
            </span>
            <span className="font-display text-[1rem] font-extrabold uppercase tracking-tight text-[#E63946] sm:text-[1.1rem]">
              5 matchs à gagner.
            </span>
            <span className="font-display text-[1rem] font-extrabold uppercase tracking-tight text-[#FFD700] sm:text-[1.1rem]">
              40 000 F à empocher.
            </span>
          </div>

          {/* Infos */}
          <div className="mt-4 flex flex-wrap gap-4 text-[0.82rem] text-white">
            <span className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#E63946]" />
              32 joueurs
            </span>
            <span className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-[#E63946]" />
              2 000 F / entrée
            </span>
            <span className="flex items-center gap-2">
              <Crown className="h-4 w-4 text-[#E63946]" />
              40 000 F au gagnant
            </span>
          </div>

          {/* Code tournoi */}
          <div className="mt-3 flex items-center gap-2 text-[0.82rem] text-white">
            <span className="text-[#E63946] font-bold">Code :</span>
            <span className="font-display text-[1.1rem] font-extrabold tracking-[0.15em] text-[#FFD700]">NOEL26</span>
          </div>

          {/* Bouton */}
          <a
            href="/tournaments"
            className="mt-5 inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-lg border border-[#E63946]/50 bg-gradient-to-r from-[#E63946] to-[#c92a37] px-6 py-3 text-[14px] font-bold uppercase tracking-[0.04em] text-white shadow-[0_6px_26px_rgba(230,57,70,0.42)] transition hover:brightness-110 active:scale-[0.99]"
          >
            PARTICIPER AU TOURNOI
          </a>
        </div>
      </div>

      <style>{`
        @keyframes noelSnow {
          0% { transform: translateY(-30px) rotate(0deg); }
          100% { transform: translateY(500px) rotate(180deg); }
        }
        @keyframes noelHalo {
          0%, 100% { opacity: 0.5; transform: translateX(-50%) scale(1); }
          50% { opacity: 1; transform: translateX(-50%) scale(1.15); }
        }
        @keyframes noelBlink {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 1; }
        }
      `}</style>
    </section>
  );
}
