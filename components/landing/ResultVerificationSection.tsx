"use client";

import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Clock,
  Maximize2,
  ShieldCheck,
  Trophy,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { RESULT_VERIFICATION_DATA } from "@/lib/landing-data";
import { StadiumPitchBackdrop } from "./StadiumPitchBackdrop";

export function ResultVerificationSection() {
  const { eyebrow, titleLine1, titleLine2, description, rules, sampleMatch } =
    RESULT_VERIFICATION_DATA;
  const [proofModalOpen, setProofModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!proofModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProofModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [proofModalOpen]);

  return (
    <section
      id="validation-resultat"
      className="relative z-20 mx-auto max-w-[1320px] px-4 pt-4 pb-12 sm:px-6 sm:pb-16 lg:px-8 lg:pb-24 xl:px-10"
    >
      <StadiumPitchBackdrop variant="penalty-box" />

      <div
        aria-hidden="true"
        className="pointer-events-none mx-auto mb-10 h-px max-w-[920px] bg-gradient-to-r from-transparent via-white/[0.1] to-transparent sm:mb-14 lg:mb-16"
      />

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div className="inline-flex items-center gap-2.5">
            <span className="h-[2px] w-6 rounded-full bg-[#14E5B8]" aria-hidden="true" />
            <p className="font-display text-[13px] font-bold uppercase tracking-[0.16em] text-[#14E5B8] sm:text-[14px]">
              {eyebrow}
            </p>
          </div>

          <h2 className="mt-3 font-display text-[30px] font-extrabold uppercase leading-[1.04] tracking-[0.01em] text-white min-[375px]:text-[32px] sm:text-[40px] lg:text-[46px]">
            {titleLine1}
            <br />
            <span className="text-[#29E879]">{titleLine2}</span>
          </h2>

          <p className="mt-4 max-w-[530px] text-[14px] leading-[1.65] text-[#DCE6FA] sm:text-[15.5px]">
            {description}
          </p>

          <ul className="mt-6 space-y-2.5" aria-label="Règles de validation par capture">
            {rules.map((rule, idx) => (
              <motion.li
                key={rule}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.45, delay: 0.12 + idx * 0.09, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3 rounded-xl border border-[#4472EA]/60 bg-[#0B258A]/[0.72] px-3.5 py-3 shadow-[0_6px_18px_rgba(4,11,40,0.26)] transition duration-200 hover:border-[#29E879]/75 hover:bg-[#0D2C9E]/85 sm:gap-3.5 sm:px-4 sm:py-3.5"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#29E879]/45 bg-[#08292F]">
                  <CheckCircle2 className="h-4 w-4 text-[#29E879]" aria-hidden="true" />
                </span>
                <span className="text-[13px] font-medium text-white sm:text-[14px]">
                  {rule}
                </span>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.62, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div className="group relative overflow-hidden rounded-xl border border-[#4472EA]/65 bg-[#0B258A]/[0.72] p-4 shadow-[0_10px_28px_rgba(4,11,40,0.3)] transition duration-200 hover:border-[#5D8BFF]/80 min-[375px]:p-5 sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#FFE600] via-[#FF1F8F] to-[#29E879] opacity-90"
            />

            <div className="relative z-10 flex items-center justify-between gap-2 border-b border-[#4B7BFF]/30 pb-3.5">
              <div className="flex min-w-0 items-center gap-2">
                <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-[#22D3EE]" aria-hidden="true" />
                <span className="truncate font-display text-[13px] font-bold uppercase tracking-[0.12em] text-white">
                  {sampleMatch.header}
                </span>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#29E879]/60 bg-[#082B2D] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#29E879]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#29E879]" aria-hidden="true" />
                {sampleMatch.status}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setProofModalOpen(true)}
              aria-label="Agrandir la capture d'écran eFootball de preuve"
              className="relative z-10 mt-4 block w-full cursor-pointer overflow-hidden rounded-xl border border-[#4472EA]/70 bg-[#07185C]/95 p-2.5 text-left transition hover:border-[#FFE600]/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29E879] min-[375px]:p-3 sm:p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[9.5px] font-bold uppercase tracking-[0.05em] text-[#C7DDF9] min-[375px]:text-[10px]">
                <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap">
                  <span className="rounded bg-[#FFE600] px-1.5 py-0.5 text-[9px] font-black text-[#060E24] sm:text-[9.5px]">
                    eFootball™
                  </span>
                  <span>
                    <span className="hidden sm:inline">FIN DU MATCH • </span>90:00
                  </span>
                </span>
                <span className="inline-flex min-h-[38px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#FFE600]/65 bg-[#FFE600]/15 px-2.5 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.03em] text-[#FFE600] transition group-hover:bg-[#FFE600]/25 sm:min-h-[36px] sm:gap-1.5 sm:px-3 sm:text-[10.5px]">
                  <Maximize2 className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span>Agrandir la capture</span>
                </span>
              </div>

              <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 min-[375px]:gap-2 sm:gap-4">
                <div className="flex min-w-0 items-center justify-between gap-1.5 sm:gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#29E879]/80 bg-[#0B221B] font-display text-[12.5px] font-extrabold text-[#29E879] min-[375px]:h-8 min-[375px]:w-8 min-[375px]:text-[14px] sm:h-11 sm:w-11 sm:text-[17px]">
                    {sampleMatch.playerOne.initial}
                  </span>
                  <div className="min-w-0 text-right">
                    <p className="truncate font-display text-[12px] font-bold text-white min-[375px]:text-[13.5px] sm:text-[16px]">
                      {sampleMatch.playerOne.name}
                    </p>
                    <p className="truncate text-[10px] font-medium text-[#C8DCF7] min-[375px]:text-[10.5px] sm:text-[11.5px]">
                      {sampleMatch.playerOne.division}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-white/25 bg-[#050C20]/95 px-2 py-1 text-center min-[375px]:px-2.5 sm:px-4 sm:py-1.5">
                  <div className="flex items-center gap-1 font-display text-[22px] font-extrabold leading-none tabular-nums text-white min-[375px]:gap-1.5 min-[375px]:text-[26px] sm:gap-2 sm:text-[36px]">
                    <span>{sampleMatch.playerOne.score}</span>
                    <span className="text-[#FFE600]">-</span>
                    <span className="text-[#CBD5E1]">{sampleMatch.playerTwo.score}</span>
                  </div>
                </div>

                <div className="flex min-w-0 items-center justify-between gap-1.5 sm:gap-2">
                  <div className="min-w-0 text-left">
                    <p className="truncate font-display text-[12px] font-bold text-[#F1F5F9] min-[375px]:text-[13.5px] sm:text-[16px]">
                      {sampleMatch.playerTwo.name}
                    </p>
                    <p className="truncate text-[10px] font-medium text-[#C8DCF7] min-[375px]:text-[10.5px] sm:text-[11.5px]">
                      {sampleMatch.playerTwo.division}
                    </p>
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#38BDF8]/70 bg-[#0C1D38] font-display text-[12.5px] font-extrabold text-[#E2E8F0] min-[375px]:h-8 min-[375px]:w-8 min-[375px]:text-[14px] sm:h-11 sm:w-11 sm:text-[17px]">
                    {sampleMatch.playerTwo.initial}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-4 text-[10.5px] font-medium text-[#A8C0E8] sm:text-[11.5px]">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" aria-hidden="true" />
                  Capture reçue en 1 min 42 s
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#29E879]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Arbitrage confirmé
                </span>
              </div>
            </button>

            <div className="relative z-10 mt-3.5 flex items-center justify-between gap-3 rounded-xl border border-[#29E879]/55 bg-[#072B2D] px-3.5 py-3 sm:px-4">
              <div className="flex min-w-0 items-center gap-2 text-[13px] font-medium text-white sm:gap-2.5 sm:text-[13.5px]">
                <Trophy className="h-4 w-4 shrink-0 text-[#29E879]" aria-hidden="true" />
                <span className="truncate">{sampleMatch.winnerLabel}</span>
              </div>
              <span className="shrink-0 whitespace-nowrap font-display text-[18px] font-extrabold tabular-nums text-[#29E879] sm:text-[20px]">
                {sampleMatch.reward}
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {proofModalOpen && mounted && typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#040B28]/82 p-3 backdrop-blur-sm sm:p-4"
            onClick={() => setProofModalOpen(false)}
          >
            <div
              className="relative max-h-[90vh] w-full max-w-[700px] overflow-y-auto rounded-xl border border-[#4B7BFF]/75 bg-[#081D6F] p-4 shadow-[0_20px_56px_rgba(3,8,30,0.75)] sm:p-7"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-3.5 sm:pb-4">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="shrink-0 rounded bg-[#FFE600] px-2 py-0.5 text-[10.5px] font-black uppercase text-[#060E24] sm:text-[11px]">
                    eFootball™
                  </span>
                  <h3 className="truncate font-display text-[15px] font-bold uppercase tracking-wide text-white min-[375px]:text-[16px] sm:text-[20px]">
                    Capture de fin de match conforme
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setProofModalOpen(false)}
                  aria-label="Fermer l'aperçu de la capture"
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition hover:bg-white/20"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative mt-4 overflow-hidden rounded-xl border border-[#3E67AA] bg-[#040B1E] p-3.5 shadow-[inset_0_0_40px_rgba(14,165,233,0.12)] sm:mt-5 sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.34),transparent_65%)]"
                />
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.08em] text-[#C7DDF9] sm:text-[11px]">
                  <span>MATCH AMICAL PvP • FIN DU MATCH (90:00)</span>
                  <span className="rounded border border-[#29E879]/60 bg-[#0D271E] px-2.5 py-0.5 text-[#29E879]">
                    PREUVE VALIDÉE
                  </span>
                </div>

                <div className="relative z-10 mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 min-[375px]:gap-2 sm:mt-6 sm:gap-5">
                  <div className="flex min-w-0 items-center justify-between gap-1.5 sm:gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#29E879] bg-[#0B221B] font-display text-[13px] font-extrabold text-[#29E879] min-[375px]:h-9 min-[375px]:w-9 min-[375px]:text-[15px] sm:h-14 sm:w-14 sm:text-[20px]">
                      {sampleMatch.playerOne.initial}
                    </div>
                    <div className="min-w-0 text-right">
                      <p className="truncate font-display text-[12.5px] font-bold text-white min-[375px]:text-[14px] sm:text-[20px]">
                        {sampleMatch.playerOne.name}
                      </p>
                      <p className="truncate text-[10px] font-medium text-[#C8DCF7] min-[375px]:text-[11px] sm:text-[12px]">
                        {sampleMatch.playerOne.division}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/25 bg-[#08132E] px-2 py-1 text-center min-[375px]:px-2.5 min-[375px]:py-1.5 sm:px-4 sm:py-2">
                    <div className="flex items-center gap-1 font-display text-[24px] font-extrabold leading-none tabular-nums text-white min-[375px]:gap-1.5 min-[375px]:text-[28px] sm:gap-2.5 sm:text-[52px]">
                      <span>{sampleMatch.playerOne.score}</span>
                      <span className="text-[#FFE600]">-</span>
                      <span className="text-[#CBD5E1]">{sampleMatch.playerTwo.score}</span>
                    </div>
                  </div>
                  <div className="flex min-w-0 items-center justify-between gap-1.5 sm:gap-2">
                    <div className="min-w-0 text-left">
                      <p className="truncate font-display text-[12.5px] font-bold text-[#F1F5F9] min-[375px]:text-[14px] sm:text-[20px]">
                        {sampleMatch.playerTwo.name}
                      </p>
                      <p className="truncate text-[10px] font-medium text-[#C8DCF7] min-[375px]:text-[11px] sm:text-[12px]">
                        {sampleMatch.playerTwo.division}
                      </p>
                    </div>
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#38BDF8]/70 bg-[#0C1D38] font-display text-[13px] font-extrabold text-[#E2E8F0] min-[375px]:h-9 min-[375px]:w-9 min-[375px]:text-[15px] sm:h-14 sm:w-14 sm:text-[20px]">
                      {sampleMatch.playerTwo.initial}
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-6 space-y-3 border-t border-white/15 pt-4 text-[11.5px] sm:text-[12px]">
                  <div>
                    <div className="flex justify-between font-semibold tabular-nums text-[#E2E8F0]">
                      <span>56 %</span>
                      <span className="text-[#93C5FD]">Possession</span>
                      <span>44 %</span>
                    </div>
                    <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-[#152444]">
                      <div className="w-[56%] bg-[#29E879]" />
                      <div className="w-[44%] bg-[#38BDF8]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-semibold tabular-nums text-[#E2E8F0]">
                      <span>7 (5 cadrés)</span>
                      <span className="text-[#93C5FD]">Tirs</span>
                      <span>3 (1 cadré)</span>
                    </div>
                    <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-[#152444]">
                      <div className="w-[70%] bg-[#29E879]" />
                      <div className="w-[30%] bg-[#38BDF8]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-semibold tabular-nums text-[#E2E8F0]">
                      <span>88 %</span>
                      <span className="text-[#93C5FD]">Précision des passes</span>
                      <span>79 %</span>
                    </div>
                    <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-[#152444]">
                      <div className="w-[53%] bg-[#29E879]" />
                      <div className="w-[47%] bg-[#38BDF8]" />
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 text-[10px] font-bold uppercase tracking-[0.07em] text-[#B8D4F8] sm:text-[11px]">
                  <span>ID MATCH #GX-84920 • SERVEUR AFRIQUE OUEST</span>
                  <span className="rounded bg-[#FFE600] px-2.5 py-1 text-[10px] font-black text-[#060E24]">
                    SUIVANT
                  </span>
                </div>
              </div>

              <p className="mt-4 text-[13px] leading-relaxed text-[#D5E1F2]">
                Prenez une capture complète de cet écran de fin de match affichant les
                pseudos et le score final, puis envoyez-la sous 5 minutes pour débloquer
                le gain ({sampleMatch.reward}).
              </p>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
