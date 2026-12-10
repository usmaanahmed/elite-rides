import { getInitials } from '../../../shared/utils/getInitials'

type PassengerAvatarProps = {
  name: string
  size?: 'small' | 'large'
}

const sizeClasses = {
  small: 'size-9 text-xs',
  large: 'size-12 text-sm',
}

// A round badge with the passenger's initials, e.g. "SK" for Sarah Khan
export function PassengerAvatar({ name, size = 'small' }: PassengerAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-accent-soft font-semibold text-accent-ink ring-1 ring-inset ring-accent/15 ${sizeClasses[size]}`}
    >
      {getInitials(name)}
    </span>
  )
}
