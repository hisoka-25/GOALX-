"use client";

import { useCallback, useRef, useState } from "react";
import { Header } from "@/components/landing/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import { NoelHeroSection } from "@/components/landing/NoelHeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { PayoutSimulatorSection } from "@/components/landing/PayoutSimulatorSection";
import { ResultVerificationSection } from "@/components/landing/ResultVerificationSection";
import { BottomInfoBar } from "@/components/landing/BottomInfoBar";
import { MobileStickyCta } from "@/components/landing/MobileStickyCta";
import {
  NAV_ITEMS,
  type GoalxActionId,
  type NavItemConfig,
} from "@/lib/landing-data";

export default function LandingClient() {
  const [activeNav, setActiveNav] = useState("accueil");
  const [howItWorksHighlighted, setHowItWorksHighlighted] = useState(false);
  const [bottomHighlight, setBottomHighlight] = useState<"regles-infos" | "support-info" | null>(null);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (sectionId === "comment-ca-marche") {
      setHowItWorksHighlighted(true);
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = setTimeout(() => setHowItWorksHighlighted(false), 1300);
    } else if (sectionId === "regles-infos" || sectionId === "support-info") {
      setBottomHighlight(sectionId as "regles-infos" | "support-info");
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = setTimeout(() => setBottomHighlight(null), 1500);
    }
  }, []);

  const triggerAction = useCallback((actionId: GoalxActionId) => {
    if (actionId === "login") {
      window.location.href = "/login";
      return;
    }
    if (actionId === "signup") {
      window.location.href = "/register";
      return;
    }
    if (actionId === "start-duel") {
      window.location.href = "/login?redirect=%2Fdashboard";
      return;
    }
    if (actionId === "tournaments") {
      window.location.href = "/login?redirect=%2Fdashboard";
      return;
    }
  }, []);

  const handleSelectNav = useCallback(
    (item: NavItemConfig) => {
      setActiveNav(item.id);
      if (item.kind === "route-hook" && item.actionId) {
        triggerAction(item.actionId);
        return;
      }
      // scroll vers la section
      const sectionMap: Record<string, string> = {
        accueil: "accueil",
        "comment-ca-marche": "comment-ca-marche",
        regles: "regles-infos",
        support: "support-info",
      };
      const sid = sectionMap[item.id];
      if (sid) scrollToSection(sid);
    },
    [scrollToSection, triggerAction]
  );

  return (
    <div className="relative flex min-h-screen flex-col bg-gradient-to-br from-[#06134D] via-[#081A63] to-[#0A217A] text-white">
      {/* Fond décoratif géométrique */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_12%,rgba(19,56,190,0.34),transparent_52%),radial-gradient(ellipse_at_84%_78%,rgba(14,45,156,0.38),transparent_55%),radial-gradient(ellipse_at_50%_100%,rgba(4,11,40,0.55),transparent_65%)]" />
        <svg
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <path d="M-60 250 L185 110 L215 152 L-30 292 Z" fill="#1338BE" fillOpacity="0.28" />
          <path d="M45 145 L108 112 L74 285 L34 252 Z" fill="#1338BE" fillOpacity="0.22" />
          <line x1="28" y1="286" x2="470" y2="140" stroke="#1338BE" strokeOpacity="0.38" strokeWidth="4" strokeLinecap="round" />
          <path d="M12 435 L390 292 L414 334 L36 477 Z" fill="#1338BE" fillOpacity="0.26" />
          <path d="M210 665 L355 575 L292 885 L195 885 Z" fill="#1338BE" fillOpacity="0.2" />
          <path d="M1480 180 L1185 335 L1162 296 L1456 142 Z" fill="#1338BE" fillOpacity="0.24" />
          <path d="M1355 315 L1288 352 L1328 535 L1384 504 Z" fill="#1338BE" fillOpacity="0.24" />
          <line x1="1385" y1="382" x2="965" y2="645" stroke="#1338BE" strokeOpacity="0.34" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M1455 595 L1110 792 L1085 752 L1430 555 Z" fill="#1338BE" fillOpacity="0.28" />
          <path d="M1195 572 L1342 485 L1265 730 L1215 702 Z" fill="#1338BE" fillOpacity="0.18" />
          <line x1="310" y1="880" x2="1120" y2="40" stroke="#1338BE" strokeOpacity="0.16" strokeWidth="1.5" />
          <line x1="460" y1="880" x2="1270" y2="40" stroke="#1338BE" strokeOpacity="0.12" strokeWidth="1" />
        </svg>
      </div>

      <Header
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        onTriggerAction={triggerAction}
      />

      <main className="relative flex flex-1 flex-col justify-between">
        <div>
          <HeroSection onStartDuel={triggerAction} />
          <NoelHeroSection />
          <HowItWorksSection highlighted={howItWorksHighlighted} />
          <PayoutSimulatorSection onStartDuel={triggerAction} />
          <ResultVerificationSection />
        </div>

        <BottomInfoBar
          highlightedSection={bottomHighlight}
          onSelectNav={handleSelectNav}
          onTriggerAction={triggerAction}
          onScrollToSection={scrollToSection}
        />
      </main>

      <MobileStickyCta onStartDuel={triggerAction} />
    </div>
  );
}
