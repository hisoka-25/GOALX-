import { Gamepad2, Lock } from "lucide-react";
import type { GoalxActionId } from "@/lib/landing-data";

interface HeroSectionProps {
  onStartDuel: (actionId: GoalxActionId) => void;
}

export function HeroSection({ onStartDuel }: HeroSectionProps) {
  return (
    <section
      id="accueil"
      className="relative z-10 min-h-[480px] overflow-hidden pt-7 pb-9 sm:min-h-[520px] sm:pt-11 sm:pb-12 md:min-h-[545px] lg:flex lg:min-h-[570px] lg:items-center lg:py-14"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 bg-[#06134D]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(41,232,121,0.12),transparent_60%),radial-gradient(ellipse_at_70%_60%,rgba(34,211,238,0.10),transparent_55%)]" />
        <div className="absolute inset-y-0 left-0 w-[90%] bg-gradient-to-r from-[#06134D] via-[#06134D]/72 via-[55%] to-transparent sm:w-[74%] md:w-[64%] lg:w-[54%]" />
        <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#06134D]/65 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#06134D] via-[#06134D]/55 to-transparent" />
      </div>

      <div className="relative z-20 mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="max-w-[540px] lg:max-w-[500px] xl:max-w-[580px]">
          <h1 className="font-display text-[clamp(1.85rem,7.2vw,2.5rem)] font-extrabold uppercase leading-[1.01] tracking-[0.01em] text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.75)] sm:text-[44px] sm:leading-[0.98] md:text-[50px] lg:text-[52px] xl:text-[60px]">
            AFFRONTEZ-VOUS SUR
            <br className="hidden sm:inline" />{" "}
            <span className="text-[#29E879]">
              <span className="normal-case">e</span>FOOTBALL
            </span>{" "}
            &amp; MISEZ EN
            <br className="hidden sm:inline" /> TOUTE SÉCURITÉ
          </h1>

          <p className="mt-3 max-w-[460px] xl:max-w-[490px] text-[13.5px] leading-[1.55] text-[#DCE6F7] drop-shadow-[0_1px_8px_rgba(0,0,0,0.8)] sm:mt-4 sm:text-[15px] sm:leading-[1.6] xl:text-[15.5px]">
            La plateforme compétitive eFootball™ n°1 en Afrique. Défiez des joueurs de
            votre niveau, engagez vos crédits, jouez sur mobile et encaissez vos gains.
          </p>

          <div className="mt-5 flex flex-col items-stretch gap-3 sm:mt-6 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => onStartDuel("start-duel")}
              className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-lg border border-[#72F7B0]/45 bg-gradient-to-r from-[#29E879] to-[#23D6A3] px-5 py-3 text-[13.5px] font-bold uppercase tracking-[0.04em] text-[#04180F] shadow-[0_6px_26px_rgba(41,232,121,0.42)] transition hover:brightness-105 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:px-6 sm:py-3.5 sm:text-[14px]"
            >
              <Gamepad2 className="h-5 w-5 shrink-0 stroke-[2.2]" aria-hidden="true" />
              COMMENCER UN DUEL
            </button>
          </div>

          <div className="mt-4 flex items-center gap-2 text-[12px] text-[#CBD8EE] drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] sm:mt-5 sm:text-[13px]">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#29E879]" aria-hidden="true" />
            <span>Dépôts &amp; Retraits instantanés par Mobile Money — Sécurisé par Jéko</span>
          </div>

          <div
            className="mt-3 flex flex-wrap items-center gap-2 sm:mt-3.5 sm:gap-2.5"
            aria-label="Moyens de paiement acceptés : Wave, MTN MoMo, Orange Money"
          >
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-white/30 bg-[#1DC3FF] px-2.5 py-1 text-[11.5px] font-extrabold text-[#041B29] shadow-[0_3px_12px_rgba(4,11,40,0.55)] sm:text-[12px]">
              <span className="inline-block h-2 w-2 rounded-full bg-white" aria-hidden="true" />
              Wave
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#FFF2A6]/50 bg-[#FFCC00] px-2.5 py-1 text-[11.5px] font-black text-[#0B1420] shadow-[0_3px_12px_rgba(4,11,40,0.55)] sm:text-[12px]">
              MTN MoMo
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-white/25 bg-[#FF6600] px-2.5 py-1 text-[11.5px] font-extrabold text-white shadow-[0_3px_12px_rgba(4,11,40,0.55)] sm:text-[12px]">
              Orange Money
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
