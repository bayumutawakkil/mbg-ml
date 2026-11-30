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
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
        <linearGradient id="mbg-logo-leaf" x1="39" y1="11" x2="53" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#mbg-logo-bg)" />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="15.25"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="1.5"
      />

      {/* Balon Opini Publik */}
      <path
        d="M15 26C15 19.3726 20.3726 14 27 14H37C43.6274 14 49 19.3726 49 26V33C49 39.6274 43.6274 45 37 45H27.5L19.5 51.2C18.5 51.97 17 51.26 17 50V44.1C15.73 42.16 15 39.84 15 37.35V26Z"
        fill="#FFFFFF"
        fillOpacity="0.14"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      {/* Gelombang Analitik Sentimen */}
      <path
        d="M21.5 31.5H25.5L28.5 24.5L33 36.5L36.8 28.5L39.5 31.5H42.5"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Aksen Daun Gizi (MBG) */}
      <path
        d="M41.5 19.5C41.5 13.8 46.2 10 52.5 10.5C52.8 16.5 48.6 21 43 21C42.4 21 41.9 20.9 41.5 20.8V19.5Z"
        fill="url(#mbg-logo-leaf)"
        stroke="#192038"
        strokeOpacity="0.22"
        strokeWidth="1"
      />
      <path
        d="M42.8 19.6C45.2 17.4 47.7 15.3 50.2 13.4"
        stroke="#FFFFFF"
        strokeOpacity="0.85"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}
