import Link from "next/link";
import Image from "next/image";

type LogoProps = {
  compact?: boolean;
  href?: string;
};

export function Logo({
  compact = false,
  href = "/"
}: LogoProps) {
  return (
    <Link
      href={href}
      className="logo"
      aria-label="GOALX — Accueil"
    >
      <div className="logo__mark-wrap" style={{ position: "relative", display: "inline-block", flexShrink: 0 }}>
        <Image
          className="logo__mark"
          src="/logo-mark.png"
          alt=""
          width={38}
          height={38}
          priority
        />
        {/* Chapeau de Noël */}
        <svg
          width="22"
          height="18"
          viewBox="0 0 22 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "-7px",
            right: "-4px",
            transform: "rotate(18deg)",
            filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.4))",
            pointerEvents: "none",
          }}
        >
          <circle cx="19" cy="2" r="2.8" fill="#fff" />
          <path
            d="M18.5 3.5 C16 6, 10 9, 3 13 L2 14.5 C2 15.3, 2.7 16, 3.5 16 L18.5 16 C19.3 16, 20 15.3, 20 14.5 L20 5 C20 4.2, 19.3 3.5, 18.5 3.5 Z"
            fill="#E63946"
          />
          <rect x="1.5" y="13" width="19" height="3.5" rx="1.5" fill="#fff" />
        </svg>
      </div>

      {!compact && (
        <span className="logo__wordmark">
          GOAL<span>X</span>
        </span>
      )}
    </Link>
  );
}
