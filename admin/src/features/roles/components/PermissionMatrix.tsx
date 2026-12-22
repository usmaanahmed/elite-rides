import type { PermissionModule, PermissionOptions } from '../types/role'

type PermissionMatrixProps = {
  options: PermissionOptions
  // The ticked permissions, e.g. ["bookings.view", "bookings.edit"]
  value: string[]
  onChange: (permissions: string[]) => void
}

// A table of pages (rows) and actions (columns). Tick a box to give that permission.
export function PermissionMatrix({ options, value, onChange }: PermissionMatrixProps) {
  function makeKey(moduleKey: string, action: string): string {
    return `${moduleKey}.${action}`
  }

  function isTicked(moduleKey: string, action: string): boolean {
    return value.includes(makeKey(moduleKey, action))
  }

  // Ticks or unticks one box.
  // Rule: create / edit / delete need "view" (you cannot edit what you cannot see),
  // so ticking them also ticks "view", and unticking "view" unticks the whole row.
  function toggle(moduleKey: string, action: string) {
    const key = makeKey(moduleKey, action)
    let newValue: string[]

    if (value.includes(key)) {
      if (action === 'view') {
        newValue = value.filter((permission) => !permission.startsWith(`${moduleKey}.`))
      } else {
        newValue = value.filter((permission) => permission !== key)
      }
    } else {
      newValue = [...value, key]
      const viewKey = makeKey(moduleKey, 'view')
      if (!newValue.includes(viewKey)) {
        newValue.push(viewKey)
      }
    }

    onChange(newValue)
  }

  // Ticks every action of a page, or clears the page when all are already ticked
  function toggleWholeRow(moduleKey: string) {
    const rowKeys = options.actions.map((action) => makeKey(moduleKey, action))
    const isWholeRowTicked = rowKeys.every((key) => value.includes(key))

    const otherPermissions = value.filter((permission) => !permission.startsWith(`${moduleKey}.`))
    if (isWholeRowTicked) {
      onChange(otherPermissions)
    } else {
      onChange([...otherPermissions, ...rowKeys])
    }
  }

  // Groups the pages by section (Overview, Addresses, ...) in the order the server sent them
  const groupNames: string[] = []
  for (const permissionModule of options.modules) {
    if (!groupNames.includes(permissionModule.group)) {
      groupNames.push(permissionModule.group)
    }
  }

  function renderRow(permissionModule: PermissionModule) {
    const isWholeRowTicked = options.actions.every((action) => isTicked(permissionModule.key, action))

    return (
      <tr key={permissionModule.key} className="border-t border-line">
        <td className="py-2 pl-3 pr-2 text-sm text-ink">{permissionModule.label}</td>
        {options.actions.map((action) => (
          <td key={action} className="w-16 py-2 text-center">
            <input
              type="checkbox"
              checked={isTicked(permissionModule.key, action)}
              onChange={() => toggle(permissionModule.key, action)}
              aria-label={`${permissionModule.label}: ${action}`}
              className="size-4 cursor-pointer accent-accent"
            />
          </td>
        ))}
        <td className="w-16 py-2 text-center">
          <input
            type="checkbox"
            checked={isWholeRowTicked}
            onChange={() => toggleWholeRow(permissionModule.key)}
            aria-label={`${permissionModule.label}: all`}
            className="size-4 cursor-pointer accent-accent"
          />
        </td>
      </tr>
    )
  }

  return (
    <div className="max-h-96 overflow-auto rounded-xl border border-line">
      <table className="w-full min-w-[420px] border-collapse">
        <thead className="sticky top-0 z-10 bg-surface-muted">
          <tr className="text-xs font-semibold uppercase tracking-wide text-muted">
            <th className="py-2 pl-3 pr-2 text-left">Page</th>
            {options.actions.map((action) => (
              <th key={action} className="w-16 py-2 text-center">
                {action}
              </th>
            ))}
            <th className="w-16 py-2 text-center">All</th>
          </tr>
        </thead>
        <tbody>
          {groupNames.map((groupName) => (
            <GroupRows
              key={groupName}
              groupName={groupName}
              columnCount={options.actions.length + 2}
              modules={options.modules.filter((permissionModule) => permissionModule.group === groupName)}
              renderRow={renderRow}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

type GroupRowsProps = {
  groupName: string
  columnCount: number
  modules: PermissionModule[]
  renderRow: (permissionModule: PermissionModule) => React.ReactNode
}

// A grey heading row (e.g. "Content") followed by the pages of that section
function GroupRows({ groupName, columnCount, modules, renderRow }: GroupRowsProps) {
  return (
    <>
      <tr className="border-t border-line bg-surface-muted/60">
        <td colSpan={columnCount} className="py-1.5 pl-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
          {groupName}
        </td>
      </tr>
      {modules.map(renderRow)}
    </>
  )
}
