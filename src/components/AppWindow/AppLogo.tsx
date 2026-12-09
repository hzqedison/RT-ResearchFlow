interface AppLogoProps {
  size?: number
  className?: string
}

export function AppLogo({ size = 22, className = '' }: AppLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="RT-ResearchFlow"
      className={className}
    >
      <rect x="4" y="4" width="40" height="40" rx="12" fill="#1A73E8" />
      <path
        d="M13 31.5L20 24.5L25.5 28L35 16.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="13" cy="31.5" r="2.6" fill="#FBBC04" />
      <circle cx="20" cy="24.5" r="2.4" fill="#E8F0FE" />
      <circle cx="25.5" cy="28" r="2.4" fill="#34A853" />
      <circle cx="35" cy="16.5" r="3.4" fill="#FFFFFF" />
      <circle cx="35" cy="16.5" r="1.6" fill="#EA4335" />
    </svg>
  )
}
