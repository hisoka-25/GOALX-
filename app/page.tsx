import type { Metadata } from "next";
import LandingClient from "@/components/landing/LandingClient";

export const metadata: Metadata = {
  title: "GOALX — Affrontez-vous sur eFootball & Misez en toute sécurité",
  description:
    "La plateforme compétitive eFootball n°1 en Afrique. Défiez des joueurs de votre niveau, engagez vos crédits, jouez sur mobile et gagnez en toute sécurité.",
  openGraph: {
    title: "GOALX — Plateforme compétitive eFootball",
    description:
      "La plateforme compétitive eSports n°1 en Afrique. Dépôts & Retraits instantanés par Mobile Money — Sécurisé par Jéko.",
    type: "website",
  },
};

export default function HomePage() {
  return <LandingClient />;
}
