"use client";

import { useEffect, useState } from "react";
import { Gamepad2 } from "lucide-react";
import type { GoalxActionId } from "@/lib/landing-data";

interface MobileStickyCtaProps {
  onStartDuel: (actionId: GoalxActionId) => void;
}

export function MobileStickyCta({ onStartDuel }: MobileStickyCtaProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      const scrolledPastHero = window.scrollY > 340;
      const footerEl = document.getElementById("regles-infos");
      const footerInView = footerEl
        ? footerEl.getBoundingClientRect().top <= window.innerHeight - 20
        : false;
      setVisible(scrolledPastHero && !footerInView);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#3E6AE1]/65 bg-[#051247]/[0.96] px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-6px_16px_rgba(4,11,40,0.45)] backdrop-blur-sm md:hidden">
      <button
        type="button"
        onClick={() => onStartDuel("start-duel")}
        className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#72F7B0]/45 bg-gradient-to-r from-[#29E879] to-[#23D6A3] px-5 py-2.5 text-[14px] font-bold uppercase tracking-[0.04em] text-[#04180F] shadow-[0_2px_10px_rgba(41,232,121,0.16)] transition active:scale-[0.99]"
      >
        <Gamepad2 className="h-4.5 w-4.5 shrink-0 stroke-[2.2]" aria-hidden="true" />
        COMMENCER UN DUEL
      </button>
    </div>
  );
}
