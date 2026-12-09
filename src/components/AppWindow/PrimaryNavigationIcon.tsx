import * as React from 'react'

export type PrimaryNavigationIconName =
  | 'dashboard'
  | 'stock'
  | 'trend'
  | 'heatmap'
  | 'strategy'
  | 'news'
  | 'ai'
  | 'messages'
  | 'settings'

interface PrimaryNavigationIconProps {
  name: PrimaryNavigationIconName
}

/**
 * Google Material Symbols Rounded style linear icons.
 */
const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export function PrimaryNavigationIcon({ name }: PrimaryNavigationIconProps) {
  switch (name) {
    case 'dashboard':
      return (
        <svg {...iconProps} data-nav-icon={name} className="g-nav-icon">
          <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
          <rect x="13.5" y="3.5" width="7" height="5" rx="1.75" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
          <rect x="13.5" y="11.5" width="7" height="9" rx="2" />
        </svg>
      )
    case 'stock':
      return (
        <svg {...iconProps} data-nav-icon={name} className="g-nav-icon">
          <path d="M4 19.5h16" />
          <path d="M7.5 16v-5" />
          <path d="M12 16V7.5" />
          <path d="M16.5 16v-3.5" />
          <path d="M5.5 10.5 9.5 7l3.5 2.5L18.5 5" />
          <path d="M15.5 5h3v3" />
        </svg>
      )
    case 'trend':
      return (
        <svg {...iconProps} data-nav-icon={name} className="g-nav-icon">
          <path d="M4 17 9.5 11.5 13.5 15 20 8" />
          <path d="M15.5 8H20v4.5" />
          <path d="M4 20h16" opacity="0.45" />
        </svg>
      )
    case 'heatmap':
      return (
        <svg {...iconProps} data-nav-icon={name} className="g-nav-icon">
          <rect x="3.5" y="4" width="17" height="16" rx="2.5" />
          <path d="M11 4v16" />
          <path d="M11 11.5h9.5" />
          <path d="M3.5 14h7.5" />
        </svg>
      )
    case 'strategy':
      return (
        <svg {...iconProps} data-nav-icon={name} className="g-nav-icon">
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
          <path d="M15.5 8.5 19.5 4.5" />
        </svg>
      )
    case 'news':
      return (
        <svg {...iconProps} data-nav-icon={name} className="g-nav-icon">
          <rect x="4" y="4" width="16" height="16" rx="2.5" />
          <path d="M8 8.5h8" />
          <path d="M8 12.5h8" />
          <path d="M8 16h5" />
        </svg>
      )
    case 'ai':
      return (
        <svg {...iconProps} data-nav-icon={name} className="g-nav-icon">
          <path d="M12 3.5c.8 4.4 2.1 5.7 6.5 6.5-4.4.8-5.7 2.1-6.5 6.5-.8-4.4-2.1-5.7-6.5-6.5 4.4-.8 5.7-2.1 6.5-6.5Z" />
          <path d="M18.5 15.5c.3 1.4.8 1.9 2.2 2.2-1.4.3-1.9.8-2.2 2.2-.3-1.4-.8-1.9-2.2-2.2 1.4-.3 1.9-.8 2.2-2.2Z" />
        </svg>
      )
    case 'messages':
      return (
        <svg {...iconProps} data-nav-icon={name} className="g-nav-icon">
          <path d="M5 17.5V6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7A2.5 2.5 0 0 1 16.5 16H9.2L5 19.5v-2Z" />
          <path d="M8.5 9.5h7" />
          <path d="M8.5 12.5h4.5" />
        </svg>
      )
    case 'settings':
      return (
        <svg {...iconProps} data-nav-icon={name} className="g-nav-icon">
          <path d="M4.5 7h4" />
          <path d="M13.5 7h6" />
          <circle cx="11" cy="7" r="2.2" />
          <path d="M4.5 12h9" />
          <path d="M18.5 12h1" />
          <circle cx="16" cy="12" r="2.2" />
          <path d="M4.5 17h3" />
          <path d="M12.5 17h7" />
          <circle cx="10" cy="17" r="2.2" />
        </svg>
      )
    default:
      return null
  }
}
