import type { ReactNode } from 'react'
import { Link } from 'react-router'

type MenuLinkProps = {
  href: string
  className: string
  // Closes the menu after the link is clicked (optional)
  onClick?: () => void
  // Runs when the mouse moves onto the link (optional)
  onPointerEnter?: () => void
  children: ReactNode
}

// A link used inside the menus, the header and the footer.
// Links to a part of the home page ("/#airports") use a normal <a>, so the browser jumps to that part.
// Links to other pages ("/airports/123", "/drive-with-us", "/") use React Router's <Link>,
// so the page opens without a full reload.
export function MenuLink({ href, className, onClick, onPointerEnter, children }: MenuLinkProps) {
  if (href.startsWith('/#')) {
    return (
      <a href={href} onClick={onClick} onPointerEnter={onPointerEnter} className={className}>
        {children}
      </a>
    )
  }

  return (
    <Link to={href} onClick={onClick} onPointerEnter={onPointerEnter} className={className}>
      {children}
    </Link>
  )
}
