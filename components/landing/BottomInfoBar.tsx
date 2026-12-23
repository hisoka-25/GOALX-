import { ArrowUpRight } from "lucide-react";
import { NAV_ITEMS, type NavItemConfig, type GoalxActionId } from "@/lib/landing-data";
import { GoalxLogo } from "./GoalxLogo";

interface BottomInfoBarProps {
  highlightedSection: "regles-infos" | "support-info" | null;
  onSelectNav: (item: NavItemConfig) => void;
  onTriggerAction: (actionId: GoalxActionId) => void;
  onScrollToSection: (sectionId: string) => void;
}

export function BottomInfoBar({
  highlightedSection,
  onSelectNav,
  onTriggerAction,
  onScrollToSection,
}: BottomInfoBarProps) {
  return (
    <footer
      id="regles-infos"
      className={`relative z-20 mt-auto w-full border-t border-[#3E6AE1]/55 bg-[#051247]/95 transition ${
        highlightedSection === "regles-infos" ? "ring-1 ring-[#29E879]/40" : ""
      }`}
    >
      <div className="mx-auto max-w-[1320px] px-4 pt-8 pb-8 sm:px-6 lg:px-8 lg:pt-12 lg:pb-10 xl:px-10">
        <div className="grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-[1.35fr_0.9fr_1fr_1.05fr] md:gap-6 lg:grid-cols-[1.45fr_0.9fr_1fr_1.05fr] lg:gap-10">
          <div className="col-span-2 md:col-span-1">
            <a
              href="#accueil"
              onClick={(e) => {
                e.preventDefault();
                onSelectNav(NAV_ITEMS[0]);
              }}
              className="inline-block rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29E879]"
              aria-label="GOALX — Retour en haut de la page"
            >
              <GoalxLogo />
            </a>
            <p className="mt-2.5 max-w-[340px] text-[12.5px] leading-[1.55] text-[#B8CBE8] sm:mt-3.5 sm:text-[13px] sm:leading-[1.65]">
              La plateforme compétitive eFootball™ n°1 en Afrique. Défiez des joueurs de
              votre niveau, engagez vos crédits et encaissez vos gains en toute sécurité.
            </p>
            <p className="mt-2.5 text-[11.5px] font-medium text-[#8FA8D0] sm:mt-4 sm:text-[12px]">
              Matchmaking équitable &bull; Arbitrage par capture &bull; Sécurisé par Jéko
            </p>
          </div>

          <div>
            <h3 className="font-display text-[13px] font-bold uppercase tracking-[0.12em] text-white">
              Navigation
            </h3>
            <ul className="mt-2.5 space-y-2 text-[12.5px] sm:mt-4 sm:space-y-2.5 sm:text-[13px]">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectNav(item);
                    }}
                    className="inline-block py-0.5 text-[#B8CBE8] transition hover:text-[#29E879]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#simulateur-gains"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection("simulateur-gains");
                  }}
                  className="inline-block py-0.5 text-[#B8CBE8] transition hover:text-[#29E879]"
                >
                  Simulateur de gains
                </a>
              </li>
              <li>
                <a
                  href="#validation-resultat"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection("validation-resultat");
                  }}
                  className="inline-block py-0.5 text-[#B8CBE8] transition hover:text-[#29E879]"
                >
                  Validation des résultats
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-[13px] font-bold uppercase tracking-[0.12em] text-white">
              Règles &amp; Sécurité
            </h3>
            <ul className="mt-2.5 space-y-2 text-[12.5px] text-[#B8CBE8] sm:mt-4 sm:space-y-2.5 sm:text-[13px]">
              <li>
                <a
                  href="#validation-resultat"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection("validation-resultat");
                  }}
                  className="inline-block py-0.5 transition hover:text-white"
                >
                  Preuve par capture sous 5 min
                </a>
              </li>
              <li>
                <a
                  href="#simulateur-gains"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection("simulateur-gains");
                  }}
                  className="inline-block py-0.5 transition hover:text-white"
                >
                  10% de commission sur cagnotte
                </a>
              </li>
              <li>
                <a
                  href="#regles-infos"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection("regles-infos");
                  }}
                  className="inline-block py-0.5 transition hover:text-white"
                >
                  Remboursement si match inachevé
                </a>
              </li>
              <li id="support-info">
                <a
                  href="#support-info"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection("support-info");
                  }}
                  className={`inline-block py-0.5 transition hover:text-white ${
                    highlightedSection === "support-info" ? "text-[#29E879] font-semibold" : ""
                  }`}
                >
                  Assistance joueurs 24/7
                </a>
                <a
                  href="https://wa.me/2250501471442"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 py-0.5 text-[#29E879] transition hover:text-white"
                >
                  WhatsApp : 00 225 05 01 47 14 42
                </a>
                <a
                  href="mailto:goalxs225@gmail.com"
                  className="inline-block py-0.5 transition hover:text-white"
                >
                  E-mail : goalxs225@gmail.com
                </a>
              </li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <h3 className="font-display text-[13px] font-bold uppercase tracking-[0.12em] text-white">
              Passer à l&apos;action
            </h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#B8CBE8] sm:mt-3.5">
              Rejoignez l&apos;arène eFootball™ et lancez votre premier duel sécurisé.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2.5 min-[440px]:grid-cols-2 md:grid-cols-1 sm:mt-4">
              <button
                type="button"
                onClick={() => onTriggerAction("start-duel")}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-between gap-2 whitespace-nowrap rounded-lg border border-[#72F7B0]/45 bg-gradient-to-r from-[#29E879] to-[#23D6A3] px-3.5 py-2.5 text-[12.5px] font-bold text-[#04180F] shadow-[0_3px_14px_rgba(41,232,121,0.25)] transition hover:brightness-105 sm:px-4 sm:text-[13px]"
              >
                <span>Commencer un duel</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onTriggerAction("login")}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-between gap-2 whitespace-nowrap rounded-lg border border-[#4472EA]/70 bg-[#0B258A]/[0.72] px-3.5 py-2.5 text-[12.5px] font-medium text-white transition hover:border-[#7EA4FF] hover:bg-[#0D2C9E] sm:px-4 sm:text-[13px]"
              >
                <span>Se connecter</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#BED2F8]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-[#3E6AE1]/40 pt-4 text-center text-[11.5px] text-[#B0C6EB] sm:mt-10 sm:flex-row sm:gap-3 sm:pt-6 sm:text-left sm:text-[12px]">
          <p>&copy; {new Date().getFullYear()} GOALX. Tous droits réservés.</p>
          <p>Dépôts &amp; Retraits Mobile Money (Wave, MTN, Orange) sécurisés par Jéko</p>
        </div>
      </div>
    </footer>
  );
}
