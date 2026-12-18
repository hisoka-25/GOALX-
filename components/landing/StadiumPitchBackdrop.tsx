export function StadiumPitchBackdrop({
  variant = "center-circle",
}: {
  variant?: "center-circle" | "penalty-box";
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.16),transparent_70%)] blur-2xl" />
      <div className="absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(19,56,190,0.24),transparent_70%)] blur-2xl" />

      {variant === "center-circle" ? (
        <svg
          viewBox="0 0 1200 460"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-[0.07]"
        >
          <rect x="40" y="24" width="1120" height="412" rx="4" stroke="#93C5FD" strokeWidth="1.5" />
          <line x1="600" y1="24" x2="600" y2="436" stroke="#93C5FD" strokeWidth="1.5" />
          <circle cx="600" cy="230" r="88" stroke="#29E879" strokeWidth="1.5" />
          <circle cx="600" cy="230" r="4" fill="#FFE600" />
          <path d="M40 120H150V340H40" stroke="#93C5FD" strokeWidth="1.5" />
          <path d="M1160 120H1050V340H1160" stroke="#93C5FD" strokeWidth="1.5" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 1200 460"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-[0.065]"
        >
          <rect x="40" y="24" width="1120" height="412" rx="4" stroke="#38BDF8" strokeWidth="1.5" />
          <path d="M1160 95H970V365H1160" stroke="#38BDF8" strokeWidth="1.5" />
          <path d="M1160 165H1085V295H1160" stroke="#29E879" strokeWidth="1.5" />
          <path d="M970 175C935 198 935 262 970 285" stroke="#FFE600" strokeWidth="1.5" />
          <circle cx="1032" cy="230" r="3.5" fill="#FFE600" />
        </svg>
      )}
    </div>
  );
}
