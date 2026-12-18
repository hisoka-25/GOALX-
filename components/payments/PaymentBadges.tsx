import React from "react";

interface PaymentLogoProps {
  size?: number;
  className?: string;
}

// Wave — logo officiel (vague bleue sur fond blanc)
export function WaveLogo({ size = 22, className }: PaymentLogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
      <rect width="48" height="48" rx="10" fill="#1DC3FF" />
      <path d="M6 26 C12 20, 18 20, 24 26 S36 32, 42 26 L42 34 C36 40, 30 40, 24 34 S12 28, 6 34 Z" fill="#fff" />
      <path d="M6 16 C12 10, 18 10, 24 16 S36 22, 42 16 L42 24 C36 30, 30 30, 24 24 S12 18, 6 24 Z" fill="#fff" opacity="0.7" />
    </svg>
  );
}

// Orange Money — logo officiel (carré orange avec OM)
export function OrangeMoneyLogo({ size = 22 }: PaymentLogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="48" height="48" rx="10" fill="#FF6600" />
      <text x="24" y="32" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="18" fontWeight="900" fill="#fff">OM</text>
    </svg>
  );
}

// MTN MoMo — logo officiel (jaune avec motif)
export function MTNLogo({ size = 22 }: PaymentLogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="48" height="48" rx="10" fill="#FFCC00" />
      <ellipse cx="24" cy="18" rx="14" ry="6" fill="#000" opacity="0.85" />
      <ellipse cx="24" cy="18" rx="14" ry="6" fill="none" stroke="#FFCC00" strokeWidth="2" />
      <rect x="16" y="24" width="16" height="3" fill="#000" opacity="0.85" />
      <text x="24" y="40" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="9" fontWeight="900" fill="#000">MoMo</text>
    </svg>
  );
}

// Moov Money — logo officiel (bleu)
export function MoovLogo({ size = 22 }: PaymentLogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="48" height="48" rx="10" fill="#0099CC" />
      <text x="24" y="32" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="900" fill="#fff">Moov</text>
    </svg>
  );
}

// Carte bancaire
export function CardLogo({ size = 22 }: PaymentLogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="48" height="48" rx="10" fill="#3d6bff" />
      <rect x="10" y="16" width="28" height="18" rx="3" fill="none" stroke="#fff" strokeWidth="2" />
      <rect x="10" y="20" width="28" height="4" fill="#fff" opacity="0.8" />
      <rect x="14" y="28" width="8" height="3" rx="1" fill="#fff" opacity="0.6" />
    </svg>
  );
}

interface PaymentBadgeProps {
  method: "wave" | "orange_money" | "mtn" | "moov" | "card";
  label?: string;
}

const METHODS = {
  wave: { logo: WaveLogo, label: "Wave", bg: "#1DC3FF", color: "#041B29" },
  orange_money: { logo: OrangeMoneyLogo, label: "Orange Money", bg: "#FF6600", color: "#fff" },
  mtn: { logo: MTNLogo, label: "MTN MoMo", bg: "#FFCC00", color: "#0B1420" },
  moov: { logo: MoovLogo, label: "Moov Money", bg: "#0099CC", color: "#fff" },
  card: { logo: CardLogo, label: "Carte", bg: "#3d6bff", color: "#fff" },
};

export function PaymentBadge({ method, label }: PaymentBadgeProps) {
  const config = METHODS[method];
  const Logo = config.logo;
  const displayLabel = label ?? config.label;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "5px 12px 5px 5px",
        border: "1px solid rgba(255,255,255,0.25)",
        borderRadius: "999px",
        background: config.bg,
        color: config.color,
        fontSize: "0.72rem",
        fontWeight: "800",
        whiteSpace: "nowrap",
      }}
    >
      <Logo size={20} />
      {displayLabel}
    </span>
  );
}
