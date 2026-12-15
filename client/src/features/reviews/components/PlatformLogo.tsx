import type { ReviewPlatform } from '../types/review'
import { GoogleLogo } from './GoogleLogo'

type PlatformLogoProps = {
  platform: ReviewPlatform
  // Size classes, e.g. "h-5 w-5"
  sizeClass: string
}

// The small Tripadvisor owl: a green circle with two eyes
function TripadvisorLogo({ sizeClass }: { sizeClass: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={sizeClass}>
      <circle cx="24" cy="24" r="24" fill="#34E0A1" />
      <circle cx="16" cy="25" r="7" fill="#fff" />
      <circle cx="32" cy="25" r="7" fill="#fff" />
      <circle cx="16" cy="25" r="3.5" fill="#000" />
      <circle cx="32" cy="25" r="3.5" fill="#000" />
      <path d="M10 16c4-4 9-5 14-5s10 1 14 5c-4-1-9-1-14-1s-10 0-14 1z" fill="#000" />
    </svg>
  )
}

// The small green Trustpilot star
function TrustpilotLogo({ sizeClass }: { sizeClass: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={sizeClass}>
      <path fill="#00B67A" d="M24 1l6.7 15.4 16.8 1.6-12.7 11 3.8 16.4L24 36.7 9.4 45.4l3.8-16.4L.5 18l16.8-1.6L24 1z" />
      <path fill="#005128" d="M33.7 31l-1.1-4.6-8.6 10.3L33.7 31z" />
    </svg>
  )
}

// Shows the logo of the platform the review is from
export function PlatformLogo({ platform, sizeClass }: PlatformLogoProps) {
  if (platform === 'tripadvisor') {
    return <TripadvisorLogo sizeClass={sizeClass} />
  }
  if (platform === 'trustpilot') {
    return <TrustpilotLogo sizeClass={sizeClass} />
  }
  return <GoogleLogo sizeClass={sizeClass} />
}
