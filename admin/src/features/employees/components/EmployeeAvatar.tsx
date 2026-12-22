import { getInitials } from '../../../shared/utils/getInitials'

type EmployeeAvatarProps = {
  name: string
  imageUrl: string | null
}

// The employee's photo, or their initials in a circle when there is no photo
export function EmployeeAvatar({ name, imageUrl }: EmployeeAvatarProps) {
  if (imageUrl) {
    return <img src={imageUrl} alt={name} className="size-10 rounded-full border border-line object-cover" />
  }

  return (
    <span className="grid size-10 place-items-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
      {getInitials(name)}
    </span>
  )
}
