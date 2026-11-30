export default function BrandLogo({ className = 'h-8 w-8' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="Logo Sentimen MBG"
      className={className}
    >
      <defs>
        <linearGradient id="mbg-logo-bg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#005A9C" />
          <stop offset="100%" stopColor="#1B365D" />
        </linearGradient>
        <linearGradient id="mbg-logo-leaf" x1="39" y1="11" x2="53" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A0E0EF" />
          <stop offset="100%" stopColor="#60C1E5" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#mbg-logo-bg)" />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="15.25"
        stroke="#A0E0EF"
        strokeOpacity="0.3"
        strokeWidth="1.5"
      />

      <path
        d="M15 26C15 19.3726 20.3726 14 27 14H37C43.6274 14 49 19.3726 49 26V33C49 39.6274 43.6274 45 37 45H27.5L19.5 51.2C18.5 51.97 17 51.26 17 50V44.1C15.73 42.16 15 39.84 15 37.35V26Z"
        fill="#A0E0EF"
        fillOpacity="0.14"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      <path
        d="M21.5 31.5H25.5L28.5 24.5L33 36.5L36.8 28.5L39.5 31.5H42.5"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M41.5 19.5C41.5 13.8 46.2 10 52.5 10.5C52.8 16.5 48.6 21 43 21C42.4 21 41.9 20.9 41.5 20.8V19.5Z"
        fill="url(#mbg-logo-leaf)"
      />
    </svg>
  )
}
