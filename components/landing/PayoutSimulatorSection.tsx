"use client";

import { useState } from "react";
import { Calculator, Gamepad2, ShieldCheck, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import {
  calculatePayout,
  formatFcfa,
  MAX_STAKE_FCFA,
  MIN_STAKE_FCFA,
  PRESET_STAKES_FCFA,
} from "@/lib/payout";
import type { GoalxActionId } from "@/lib/landing-data";
import { StadiumPitchBackdrop } from "./StadiumPitchBackdrop";

interface PayoutSimulatorSectionProps {
  onStartDuel: (actionId: GoalxActionId) => void;
}

export function PayoutSimulatorSection({ onStartDuel }: PayoutSimulatorSectionProps) {
  const [stakeInput, setStakeInput] = useState<string>("1000");

  const parsedStake = Number(stakeInput);
  const payout = calculatePayout(
    Number.isFinite(parsedStake) && parsedStake > 0 ? parsedStake : 1000
  );
  const isOutOfRange =
    stakeInput.trim() === "" ||
    Number.isNaN(parsedStake) ||
    parsedStake < MIN_STAKE_FCFA ||
    parsedStake > MAX_STAKE_FCFA;

  return (
    <section
      id="simulateur-gains"
      className="relative z-20 mx-auto max-w-[1320px] px-4 pt-2 pb-12 sm:px-6 sm:pb-16 lg:px-8 lg:pb-24 xl:px-10"
    >
      <StadiumPitchBackdrop variant="center-circle" />

      <motion.div
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-xl border border-[#4472EA]/60 bg-[#0B258A]/[0.72] p-4.5 shadow-[0_10px_28px_rgba(4,11,40,0.3)] sm:p-7 md:p-8 lg:p-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#22D3EE] via-[#FFE600] to-[#29E879] opacity-90"
        />

        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-[#FFE600]">
              <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="font-display text-[13px] font-bold uppercase tracking-[0.14em]">
                Simulateur de gain transparent
              </span>
            </div>

            <h2 className="mt-2 font-display text-[26px] font-extrabold uppercase leading-[1.06] tracking-[0.01em] text-white min-[375px]:text-[28px] sm:text-[34px]">
              CALCULEZ VOS GAINS{" "}
              <span className="text-[#29E879]">AVANT DE MISER</span>
            </h2>

            <p className="mt-3 max-w-[480px] text-[13.5px] leading-[1.6] text-[#DCE6FA] sm:text-[14px]">
              Exemple concret : pour une mise de{" "}
              <strong className="font-semibold text-white">1 000 FCFA</strong> contre un
              adversaire à mise égale, vous recevez{" "}
              <strong className="font-semibold text-[#29E879]">1 800 FCFA</strong> nets
              après 10 % de commission.
            </p>

            <div className="mt-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#C6D8FA]">
                Choisir une mise rapide
              </p>
              <div className="mt-2.5 grid grid-cols-6 gap-2 sm:flex sm:flex-wrap">
                {PRESET_STAKES_FCFA.map((preset, index) => {
                  const isSelected = payout.stake === preset && !isOutOfRange;
                  const mobileSpanClass = index < 3 ? "col-span-2" : "col-span-3";
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setStakeInput(String(preset))}
                      className={`${mobileSpanClass} min-h-[44px] cursor-pointer whitespace-nowrap rounded-lg border px-1.5 py-2 text-center text-[11.5px] font-semibold tabular-nums transition min-[375px]:px-2 min-[375px]:text-[12.5px] sm:min-h-[40px] sm:px-3.5 sm:text-[13px] ${
                        isSelected
                          ? "border-[#29E879] bg-[#082E33] text-[#29E879] shadow-[0_0_12px_rgba(41,232,121,0.2)]"
                          : "border-[#4472EA]/65 bg-[#071A68]/90 text-[#F1F5F9] hover:border-[#7EA4FF] hover:text-white"
                      }`}
                    >
                      {formatFcfa(preset)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 w-full sm:max-w-[320px]">
              <label
                htmlFor="stake-simulator-input"
                className="block text-[12px] font-semibold uppercase tracking-[0.08em] text-[#C6D8FA]"
              >
                Ou saisissez votre mise (FCFA)
              </label>
              <div className="relative mt-2">
                <input
                  id="stake-simulator-input"
                  type="number"
                  min={MIN_STAKE_FCFA}
                  max={MAX_STAKE_FCFA}
                  step={100}
                  value={stakeInput}
                  onChange={(e) => setStakeInput(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-[#4472EA]/75 bg-[#061554] px-4 py-2.5 pr-16 text-[15px] font-bold tabular-nums text-white outline-none transition focus:border-[#29E879] focus:ring-2 focus:ring-[#29E879]/25"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] font-bold text-[#BED2F8]">
                  FCFA
                </span>
              </div>
              {isOutOfRange && (
                <p className="mt-1.5 text-[12px] text-[#FBBF24]">
                  Mise comprise entre {formatFcfa(MIN_STAKE_FCFA)} et{" "}
                  {formatFcfa(MAX_STAKE_FCFA)}.
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[#4472EA]/60 bg-[#07185C]/92 p-4 pb-6 sm:p-6">
              <div className="space-y-3 text-[13px] sm:text-[13.5px]">
                <div className="flex items-center justify-between gap-3 text-[#DCE6FA]">
                  <span>Votre mise engagée</span>
                  <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-white">
                    {formatFcfa(payout.stake)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-[#DCE6FA]">
                  <span>Mise de l&apos;adversaire</span>
                  <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-white">
                    {formatFcfa(payout.stake)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-[#4B7BFF]/30 pt-3 text-white">
                  <span>Cagnotte totale du duel</span>
                  <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-white">
                    {formatFcfa(payout.totalPot)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-[#DCE6FA]">
                  <span>Commission GOALX (10 %)</span>
                  <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums text-[#FBBF24]">
                    - {formatFcfa(payout.commissionAmount)}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#29E879]/50 bg-[#072B2D] px-3.5 py-3.5 sm:px-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8DECB4] sm:text-[11.5px]">
                    Gain net crédité si victoire
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[12px] tabular-nums text-[#9FE8BF]">
                    <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Bénéfice net : +{formatFcfa(payout.netProfit)}
                  </p>
                </div>
                <span className="whitespace-nowrap font-display text-[26px] font-extrabold leading-none tabular-nums text-[#29E879] min-[375px]:text-[30px] sm:text-[34px]">
                  {formatFcfa(payout.netPayout)}
                </span>
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-1.5 text-[12px] text-[#B4C8EA]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#22D3EE]" aria-hidden="true" />
                  100 % remboursé si match inachevé
                </p>
                <button
                  type="button"
                  onClick={() => onStartDuel("start-duel")}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#72F7B0]/45 bg-gradient-to-r from-[#29E879] to-[#23D6A3] px-4 py-2.5 text-[12.5px] font-bold tabular-nums text-[#04180F] shadow-[0_4px_18px_rgba(41,232,121,0.34)] transition hover:brightness-105 min-[375px]:text-[13px] sm:min-h-[40px]"
                >
                  <Gamepad2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Jouer pour {formatFcfa(payout.stake)}
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
