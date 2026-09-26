import type { ComponentType } from "react"

export interface MenuItem {
  id: string
  label: string
  icon: ComponentType<{ className?: string }>
  href?: string
  badge?: string | number
  submenu?: MenuItem[]
}

export interface SidebarProps {
  className?: string
  onCollapsedChange?: (collapsed: boolean) => void
  mobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
}

export interface SidebarMenuProps {
  isCollapsed?: boolean
  onItemClick?: () => void
}

export interface SidebarMenuItemProps {
  item: MenuItem
  isCollapsed?: boolean
  isSubmenu?: boolean
  isExpanded?: boolean
  onToggleSubmenu?: () => void
  onClick?: () => void
}

export interface SidebarUserCardProps {
  isCollapsed?: boolean
}
