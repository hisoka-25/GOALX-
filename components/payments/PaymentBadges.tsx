import React from "react";

interface PaymentLogoProps {
  size?: number;
  className?: string;
}

// Wave — logo pingouin officiel
export function WaveLogo({ size = 22, className }: PaymentLogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
      <rect width="48" height="48" rx="10" fill="#1DC3FF" />
      {/* corps pingouin */}
      <ellipse cx="24" cy="28" rx="11" ry="14" fill="#0A2E3A" />
      {/* ventre blanc */}
      <ellipse cx="24" cy="29" rx="7" ry="10" fill="#fff" />
      {/* tete */}
      <circle cx="24" cy="16" r="8" fill="#0A2E3A" />
      {/* yeux */}
      <circle cx="21" cy="15" r="2" fill="#fff" />
      <circle cx="27" cy="15" r="2" fill="#fff" />
      <circle cx="21" cy="15" r="1" fill="#000" />
      <circle cx="27" cy="15" r="1" fill="#000" />
      {/* bec orange */}
      <path d="M22 18 L26 18 L24 21 Z" fill="#FF6600" />
      {/* aile */}
      <ellipse cx="14" cy="28" rx="4" ry="8" fill="#0A2E3A" transform="rotate(10 14 28)" />
      {/* pieds orange */}
      <ellipse cx="20" cy="42" rx="3" ry="2" fill="#FF6600" />
      <ellipse cx="28" cy="42" rx="3" ry="2" fill="#FF6600" />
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

interface PaymentMethodChipProps {
  method: "wave" | "orange_money" | "mtn" | "moov" | "djamo" | "card";
  label?: string;
  active?: boolean;
  onClick?: () => void;
}

const CHIP_METHODS: Record<string, { logo: React.FC<PaymentLogoProps>; label: string; bg: string; color: string }> = {
  wave: { logo: WaveLogo, label: "Wave", bg: "#1DC3FF", color: "#041B29" },
  orange_money: { logo: OrangeMoneyLogo, label: "Orange Money", bg: "#FF6600", color: "#fff" },
  mtn: { logo: MTNLogo, label: "MTN MoMo", bg: "#FFCC00", color: "#0B1420" },
  moov: { logo: MoovLogo, label: "Moov Money", bg: "#0099CC", color: "#fff" },
  djamo: { logo: CardLogo, label: "Djamo", bg: "#6C5CE7", color: "#fff" },
  card: { logo: CardLogo, label: "Carte", bg: "#3d6bff", color: "#fff" },
};

export function PaymentMethodChip({ method, label, active, onClick }: PaymentMethodChipProps) {
  const config = CHIP_METHODS[method] ?? CHIP_METHODS.card;
  const Logo = config.logo;
  const displayLabel = label ?? config.label;

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "8px 14px 8px 8px",
        border: active ? "2px solid #29E879" : "1px solid rgba(255,255,255,0.2)",
        borderRadius: "10px",
        background: active ? "rgba(41,232,121,0.12)" : "rgba(14,21,48,0.6)",
        color: active ? "#29E879" : "var(--text-soft, #DCE6F7)",
        fontSize: "0.78rem",
        fontWeight: "800",
        cursor: "pointer",
        whiteSpace: "nowrap",
        boxShadow: active ? "0 0 14px rgba(41,232,121,0.35)" : "none",
        transition: "all 160ms ease",
      }}
    >
      <Logo size={24} />
      {displayLabel}
    </button>
  );
}
