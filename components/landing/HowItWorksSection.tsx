"use client";

import { Gamepad2, ImagePlus, Users } from "lucide-react";
import { motion } from "motion/react";
import { HOW_IT_WORKS_STEPS, type HowItWorksStep } from "@/lib/landing-data";
import { StadiumPitchBackdrop } from "./StadiumPitchBackdrop";

interface HowItWorksSectionProps {
  highlighted: boolean;
}

const ACCENT_STYLES: Record<
  HowItWorksStep["accent"],
  { iconColor: string; iconBox: string; stepNum: string; cardHoverBorder: string; topBar: string; glowBg: string }
> = {
  green: {
    iconColor: "text-[#29E879]",
    iconBox: "border-[#29E879]/45 bg-[#08292F] shadow-[0_0_16px_rgba(41,232,121,0.12)] group-hover:border-[#29E879]/80",
    stepNum: "text-[#34D399]/75 group-hover:text-[#29E879]",
    cardHoverBorder: "hover:border-[#29E879]/75",
    topBar: "from-transparent via-[#29E879] to-transparent",
    glowBg: "radial-gradient(circle at 18% 15%, rgba(41, 232, 121, 0.1), transparent 58%)",
  },
  cyan: {
    iconColor: "text-[#22D3EE]",
    iconBox: "border-[#22D3EE]/45 bg-[#082452] shadow-[0_0_16px_rgba(34,211,238,0.12)] group-hover:border-[#22D3EE]/80",
    stepNum: "text-[#38BDF8]/75 group-hover:text-[#22D3EE]",
    cardHoverBorder: "hover:border-[#22D3EE]/75",
    topBar: "from-transparent via-[#22D3EE] to-transparent",
    glowBg: "radial-gradient(circle at 18% 15%, rgba(34, 211, 238, 0.1), transparent 58%)",
  },
  gold: {
    iconColor: "text-[#F5C418]",
    iconBox: "border-[#F5C418]/45 bg-[#1B2246] shadow-[0_0_16px_rgba(245,196,24,0.12)] group-hover:border-[#F5C418]/80",
    stepNum: "text-[#FACC15]/75 group-hover:text-[#F5C418]",
    cardHoverBorder: "hover:border-[#F5C418]/75",
    topBar: "from-transparent via-[#F5C418] to-transparent",
    glowBg: "radial-gradient(circle at 18% 15%, rgba(245, 196, 24, 0.1), transparent 58%)",
  },
};

export function HowItWorksSection({ highlighted }: HowItWorksSectionProps) {
  const renderStepIcon = (step: HowItWorksStep) => {
    const colorClass = ACCENT_STYLES[step.accent].iconColor;
    switch (step.icon) {
      case "users": return <Users className={`h-5 w-5 ${colorClass}`} aria-hidden="true" />;
      case "gamepad": return <Gamepad2 className={`h-5 w-5 ${colorClass}`} aria-hidden="true" />;
      case "screenshot": return <ImagePlus className={`h-5 w-5 ${colorClass}`} aria-hidden="true" />;
    }
  };

  return (
    <section
      id="comment-ca-marche"
      className={`relative z-20 mx-auto max-w-[1320px] px-4 pt-10 pb-12 sm:px-6 sm:pt-14 sm:pb-16 lg:px-8 lg:pt-20 lg:pb-24 xl:px-10 ${highlighted ? "section-highlight-pulse" : ""}`}
    >
      <StadiumPitchBackdrop variant="center-circle" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-[920px] text-center"
      >
        <p className="font-display text-[13px] font-bold uppercase tracking-[0.18em] text-[#14E5B8] sm:text-[14px]">
          COMMENT ÇA MARCHE
        </p>
        <h2 className="mt-2 font-display text-[28px] font-extrabold uppercase leading-[1.05] tracking-[0.01em] text-white sm:text-[36px] lg:text-[42px]">
          UN PARCOURS COMPÉTITIF EN{" "}
          <span className="text-[#29E879]">3 ÉTAPES</span>
        </h2>
        <p className="mx-auto mt-3 max-w-[650px] text-[14px] leading-[1.55] text-[#B8CBE8] sm:mt-3.5 sm:text-[15.5px] sm:leading-[1.6]">
          Chaque rencontre suit un cadre clair : matchmaking équitable, jeu réel dans
          eFootball™ sur mobile et confirmation rapide.
        </p>
      </motion.div>

      <div className="relative mt-8 sm:mt-12 lg:mt-14">
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute left-[12%] right-[12%] top-1/2 -z-10 h-[2px] -translate-y-1/2 overflow-hidden bg-[#1D3E8A]"
        >
          <motion.div
            animate={{ x: ["-45%", "145%"] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
            className="h-full w-[42%] bg-gradient-to-r from-transparent via-[#29E879]/85 via-50% to-transparent"
          />
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3 md:gap-4 lg:gap-6 xl:gap-7 rounded-2xl">
          {HOW_IT_WORKS_STEPS.map((step, index) => {
            const accent = ACCENT_STYLES[step.accent];
            return (
              <motion.article
                key={step.id}
                initial={{ opacity: 0, y: 34, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.58, delay: index * 0.14, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -6, transition: { duration: 0.24, ease: "easeOut" } }}
                className={`group relative flex flex-col overflow-hidden rounded-xl border border-[#3E6AE1]/65 bg-[#0B258A]/[0.72] p-4.5 shadow-[0_8px_24px_rgba(4,11,40,0.28)] transition-colors duration-200 sm:p-6 md:min-h-[250px] md:p-5 lg:min-h-[275px] lg:p-7 xl:p-8 ${accent.cardHoverBorder}`}
              >
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${accent.topBar}`}
                />
                <div
                  aria-hidden="true"
                  style={{ background: accent.glowBg }}
                  className="pointer-events-none absolute inset-0 opacity-65 transition-opacity duration-300 group-hover:opacity-100"
                />

                <div className="relative z-10 flex items-center justify-between border-b border-[#4B7BFF]/25 pb-3.5">
                  <motion.div
                    whileHover={{ scale: 1.08, rotate: -3 }}
                    transition={{ type: "spring", stiffness: 360, damping: 20 }}
                    className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-all duration-300 lg:h-12 lg:w-12 ${accent.iconBox}`}
                  >
                    {renderStepIcon(step)}
                  </motion.div>
                  <span
                    aria-hidden="true"
                    className={`font-display text-[28px] font-extrabold leading-none tracking-tight transition-colors duration-300 lg:text-[36px] ${accent.stepNum}`}
                  >
                    {step.stepCode}
                  </span>
                </div>

                <div className="relative z-10 mt-4 flex flex-1 flex-col lg:mt-6">
                  <h3 className="font-display text-[17.5px] font-bold uppercase leading-[1.18] tracking-[0.02em] text-white sm:text-[19px] md:text-[17.5px] lg:text-[20px] xl:text-[21px]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-[1.55] text-[#DCE6FA] lg:mt-3 lg:text-[14px] lg:leading-[1.6]">
                    {step.segments.map((segment, segIndex) =>
                      segment.highlight ? (
                        <strong key={segIndex} className="font-semibold text-[#E8EFF8]">
                          {segment.text}
                        </strong>
                      ) : (
                        <span key={segIndex}>{segment.text}</span>
                      )
                    )}
                  </p>
                </div>

                <div
                  aria-hidden="true"
                  className="relative z-10 mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.06] lg:mt-6"
                >
                  <div
                    className={`h-full w-1/3 rounded-full bg-gradient-to-r ${accent.topBar} transition-all duration-500 group-hover:w-full`}
                  />
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
