import type { ReactNode } from 'react'
import { Link } from 'react-router'

type MenuLinkProps = {
  href: string
  className: string
  // Closes the menu after the link is clicked
  onClick: () => void
  children: ReactNode
}

// A link used inside the menus.
// Links to a part of the home page ("/#airports") use a normal <a>, so the browser jumps to that part.
// Links to other pages ("/airports/123") use React Router's <Link>, so the page opens without a full reload.
export function MenuLink({ href, className, onClick, children }: MenuLinkProps) {
  if (href.startsWith('/#')) {
    return (
      <a href={href} onClick={onClick} className={className}>
        {children}
      </a>
    )
  }

  return (
    <Link to={href} onClick={onClick} className={className}>
      {children}
    </Link>
  )
}
