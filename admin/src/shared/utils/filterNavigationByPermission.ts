import { getPermissionModuleForPath } from '../constants/routePermissions'
import type { NavItem, NavSection, QuickAction } from '../types/navigation'

type CanViewFunction = (moduleKey: string, action: string) => boolean

// True when the logged in person is allowed to open this page
function canOpenPage(path: string, hasPermission: CanViewFunction): boolean {
  const moduleKey = getPermissionModuleForPath(path)
  if (moduleKey === null) return true
  return hasPermission(moduleKey, 'view')
}

// Keeps only the menu items the person may open, and drops sections that end up empty
export function filterSections(sections: NavSection[], hasPermission: CanViewFunction): NavSection[] {
  const allowedSections: NavSection[] = []
  for (const section of sections) {
    const allowedItems = section.items.filter((item) => canOpenPage(item.path, hasPermission))
    if (allowedItems.length > 0) {
      allowedSections.push({ title: section.title, items: allowedItems })
    }
  }
  return allowedSections
}

export function filterItems(items: NavItem[], hasPermission: CanViewFunction): NavItem[] {
  return items.filter((item) => canOpenPage(item.path, hasPermission))
}

export function filterQuickActions(actions: QuickAction[], hasPermission: CanViewFunction): QuickAction[] {
  return actions.filter((action) => canOpenPage(action.path, hasPermission))
}
