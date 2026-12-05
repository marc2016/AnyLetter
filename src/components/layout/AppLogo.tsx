/** The AnyLetter mark: a closed envelope with a petrol seal (same artwork as the app icon). */
export function AppLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden focusable="false" className="app-logo">
      <rect width="100" height="100" rx="22.5" fill="#F7F3EC" />
      <rect x="11" y="23" width="78" height="56" rx="5" fill="#FFFFFF" stroke="#CDBFA9" strokeWidth="2.5" />
      <path d="M13 79 L42 55 M87 79 L58 55" fill="none" stroke="#DDD2C1" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M11.5 25 L50 55 L88.5 25 Z"
        fill="#EFE7DA"
        stroke="#CDBFA9"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle
        cx="50"
        cy="55"
        r="11"
        fill="#0E7580"
        stroke="#0E7580"
        strokeWidth="4.5"
        strokeDasharray="2.1 1.7"
        strokeLinecap="round"
      />
      <circle cx="50" cy="55" r="8.2" fill="none" stroke="#5FB7BE" strokeWidth="1" />
      <path
        d="M45.8 60 L50 49.5 L54.2 60 M47.3 56.4 H52.7"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
