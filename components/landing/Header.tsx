"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV_ITEMS, type NavItemConfig, type GoalxActionId } from "@/lib/landing-data";
import { GoalxLogo } from "./GoalxLogo";

interface HeaderProps {
  activeNav: string;
  onSelectNav: (item: NavItemConfig) => void;
  onTriggerAction: (actionId: GoalxActionId) => void;
}

export function Header({ activeNav, onSelectNav, onTriggerAction }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, item: NavItemConfig) => {
    e.preventDefault();
    setMobileOpen(false);
    onSelectNav(item);
  };

  const handleActionClick = (actionId: GoalxActionId) => {
    setMobileOpen(false);
    onTriggerAction(actionId);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#3E6AE1]/50 bg-[#051247]/92 backdrop-blur-sm">
      <div className="mx-auto flex h-[66px] sm:h-[70px] max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 xl:px-10">
        <a
          href="#accueil"
          onClick={(e) => handleNavClick(e, NAV_ITEMS[0])}
          className="shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29E879] rounded-md"
          aria-label="GOALX — Retour à l'accueil"
        >
          <GoalxLogo />
        </a>

        <nav aria-label="Navigation principale" className="hidden lg:flex items-center gap-4 xl:gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                aria-current={isActive ? "page" : undefined}
                className={`whitespace-nowrap shrink-0 text-[13px] xl:text-[13.5px] font-medium transition-colors duration-150 focus:outline-none focus-visible:text-[#29E879] ${
                  isActive ? "text-[#29E879]" : "text-[#A0AEC2] hover:text-white"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden lg:flex shrink-0 items-center gap-2.5 xl:gap-3">
          <button
            type="button"
            onClick={() => handleActionClick("login")}
            className="whitespace-nowrap shrink-0 cursor-pointer rounded-md border border-[#4472EA]/75 bg-[#0A227E]/90 px-3.5 py-2 xl:px-4 text-[13px] xl:text-[13.5px] font-medium text-white transition hover:border-[#7EA4FF] hover:bg-[#0D2C9E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29E879]"
          >
            Se connecter
          </button>
          <button
            type="button"
            onClick={() => handleActionClick("signup")}
            className="whitespace-nowrap shrink-0 cursor-pointer rounded-md bg-gradient-to-r from-[#29E879] to-[#23D7A6] px-4 py-2 xl:px-4.5 text-[13px] xl:text-[13.5px] font-bold text-[#05140D] shadow-[0_0_22px_rgba(41,232,121,0.42)] transition hover:brightness-105 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            S'inscrire / Jouer
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-menu"
          aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#4472EA]/75 bg-[#0A227E]/90 text-white transition hover:border-[#29E879]/75 lg:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation-menu"
          className="max-h-[calc(100vh-66px)] overflow-y-auto border-t border-[#3E6AE1]/55 bg-[#051247]/98 px-4 py-4 backdrop-blur-md sm:px-6 lg:hidden"
        >
          <nav aria-label="Navigation mobile" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3.5 py-2.5 text-[15px] font-medium transition ${
                    isActive
                      ? "bg-[#29E879]/12 text-[#29E879]"
                      : "text-[#B4C1D4] hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-white/[0.08] pt-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleActionClick("login")}
              className="min-h-[44px] w-full cursor-pointer rounded-lg border border-[#3259B8]/70 bg-[#081548]/90 px-4 py-2.5 text-[14px] font-medium text-white transition hover:border-[#537EE6]"
            >
              Se connecter
            </button>
            <button
              type="button"
              onClick={() => handleActionClick("signup")}
              className="min-h-[44px] w-full cursor-pointer rounded-lg bg-gradient-to-r from-[#29E879] to-[#23D7A6] px-4 py-2.5 text-[14px] font-bold text-[#05140D] shadow-[0_0_18px_rgba(41,232,121,0.35)] transition hover:brightness-105"
            >
              S'inscrire / Jouer
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
