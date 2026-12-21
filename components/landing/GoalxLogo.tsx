export function GoalxLogo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className="relative shrink-0">
        <svg
          width="38"
          height="40"
          viewBox="0 0 38 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="drop-shadow-[0_0_10px_rgba(41,232,121,0.5)]"
        >
          <defs>
            <linearGradient id="gx-shield-stroke" x1="4" y1="2" x2="34" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#22D3EE" />
              <stop offset="100%" stopColor="#29E879" />
            </linearGradient>
            <linearGradient id="gx-shield-fill" x1="19" y1="3" x2="19" y2="37" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0E2238" />
              <stop offset="100%" stopColor="#08161E" />
            </linearGradient>
          </defs>
          <path
            d="M19 2.5L33.5 7.8V19.6C33.5 28.1 27.3 34.4 19 37.5C10.7 34.4 4.5 28.1 4.5 19.6V7.8L19 2.5Z"
            fill="url(#gx-shield-fill)"
            stroke="url(#gx-shield-stroke)"
            strokeWidth="2.2"
          />
          <path
            d="M19 6L30.2 10.2V19.5C30.2 26.1 25.4 31.1 19 33.7C12.6 31.1 7.8 26.1 7.8 19.5V10.2L19 6Z"
            stroke="url(#gx-shield-stroke)"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <path
            d="M17.5 15.2H12.9C12.1 15.2 11.6 15.7 11.6 16.5V23.4C11.6 24.2 12.1 24.7 12.9 24.7H17.5V20.1H14.8"
            stroke="#FFFFFF"
            strokeWidth="2.3"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <path
            d="M20.2 15.1L26.1 24.8M26.1 15.1L20.2 24.8"
            stroke="#FFFFFF"
            strokeWidth="2.3"
            strokeLinecap="square"
          />
        </svg>

        {/* Chapeau de Noël */}
        <svg
          width="22"
          height="18"
          viewBox="0 0 22 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="absolute"
          style={{
            top: "-7px",
            right: "-4px",
            transform: "rotate(18deg)",
            filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.4))",
          }}
        >
          {/* Boule blanche du pompon */}
          <circle cx="19" cy="2" r="2.8" fill="#fff" />
          {/* Corps du chapeau rouge */}
          <path
            d="M18.5 3.5 C16 6, 10 9, 3 13 L2 14.5 C2 15.3, 2.7 16, 3.5 16 L18.5 16 C19.3 16, 20 15.3, 20 14.5 L20 5 C20 4.2, 19.3 3.5, 18.5 3.5 Z"
            fill="#E63946"
          />
          {/* Rebord blanc */}
          <rect x="1.5" y="13" width="19" height="3.5" rx="1.5" fill="#fff" />
        </svg>
      </div>

      <span className="font-display text-[22px] font-extrabold tracking-[0.04em] text-white leading-none">
        GOALX
      </span>
    </span>
  );
}
