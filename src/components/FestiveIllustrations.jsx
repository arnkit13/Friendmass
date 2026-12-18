export function ChristmasTreeIcon({ size = 44, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <polygon points="32,6 16,28 48,28" fill="#174B35" />
      <polygon points="32,18 12,42 52,42" fill="#216649" />
      <polygon points="32,30 8,54 56,54" fill="#174B35" />
      <rect x="27" y="54" width="10" height="8" rx="2" fill="#7D4E2D" />
      <polygon
        points="32,2 34.5,7.5 40.5,8 36,12 37.5,18 32,15 26.5,18 28,12 23.5,8 29.5,7.5"
        fill="#E5BD65"
      />
      <circle cx="26" cy="34" r="3" fill="#C62835" />
      <circle cx="39" cy="38" r="3" fill="#E5BD65" />
      <circle cx="22" cy="48" r="3" fill="#E5BD65" />
      <circle cx="42" cy="49" r="3" fill="#C62835" />
    </svg>
  );
}

export function GiftBoxIcon({ size = 40, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="10" y="26" width="44" height="30" rx="5" fill="#C62835" />
      <rect x="7" y="18" width="50" height="10" rx="4" fill="#D93442" />
      <rect x="28" y="18" width="8" height="38" fill="#E5BD65" />
      <rect x="10" y="37" width="44" height="6" fill="#E5BD65" />
      <path
        d="M32 18C26 10 18 11 19 17C20 20 27 19 32 18Z"
        fill="#F9E5AC"
        stroke="#E5BD65"
        strokeWidth="2"
      />
      <path
        d="M32 18C38 10 46 11 45 17C44 20 37 19 32 18Z"
        fill="#F9E5AC"
        stroke="#E5BD65"
        strokeWidth="2"
      />
    </svg>
  );
}

export function CandyCaneIcon({ size = 36, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M24 24C24 14 38 12 42 20C44 24 42 30 39 36L28 56"
        stroke="#FFF8E9"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M24 24C24 14 38 12 42 20C44 24 42 30 39 36L28 56"
        stroke="#C62835"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray="6 8"
      />
    </svg>
  );
}

export function StarOrnamentIcon({ size = 34, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="28" y="6" width="8" height="6" rx="2" fill="#E5BD65" />
      <circle cx="32" cy="36" r="22" fill="#C62835" stroke="#E5BD65" strokeWidth="3" />
      <polygon
        points="32,22 35.5,31 45,31.5 37.5,37.5 40,47 32,41.5 24,47 26.5,37.5 19,31.5 28.5,31"
        fill="#E5BD65"
      />
    </svg>
  );
}
