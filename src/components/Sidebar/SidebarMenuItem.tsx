import { Link, useLocation } from "react-router-dom"
import { ChevronDownIcon, ChevronRightIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "cn"
import type { MenuItem } from "./SidebarMenu"

interface SidebarMenuItemProps {
  item: MenuItem
  isCollapsed?: boolean
  isSubmenu?: boolean
  isExpanded?: boolean
  onToggleSubmenu?: () => void
  onClick?: () => void
}

export function SidebarMenuItem({
  item,
  isCollapsed,
  isSubmenu,
  isExpanded,
  onToggleSubmenu,
  onClick,
}: SidebarMenuItemProps) {
  const location = useLocation()
  const Icon = item.icon

  const isActive = item.href ? location.pathname === item.href : false
  const hasSubmenu = item.submenu && item.submenu.length > 0

  const baseClasses =
    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 relative group"

  const stateClasses = {
    default: "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
    active: "bg-sidebar-primary text-sidebar-primary-foreground shadow-md hover:shadow-lg",
    submenu: "text-sidebar-foreground/60 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground",
  }

  const state = isActive ? "active" : isSubmenu ? "submenu" : "default"

  return (
    <>
      {item.href && !hasSubmenu ? (
        <Link
          to={item.href}
          onClick={onClick}
          className={cn(
            baseClasses,
            stateClasses[state],
            isCollapsed && "justify-center"
          )}
          title={isCollapsed ? item.label : undefined}
        >
          <Icon className={cn("size-5 shrink-0", isActive && "brightness-110")} />

          {!isCollapsed && (
            <>
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <Badge
                  variant={isActive ? "secondary" : "outline"}
                  className={cn(
                    "ml-auto size-6 flex items-center justify-center p-0 text-xs",
                    isActive && "bg-sidebar-primary-foreground text-sidebar-primary"
                  )}
                >
                  {item.badge}
                </Badge>
              )}
            </>
          )}

          {/* Hover tooltip for collapsed state */}
          {isCollapsed && (
            <div className="absolute left-full ml-2 hidden group-hover:block bg-sidebar-accent text-sidebar-accent-foreground px-2 py-1 rounded text-xs whitespace-nowrap z-50">
              {item.label}
              {item.badge && ` (${item.badge})`}
            </div>
          )}
        </Link>
      ) : (
        <button
          onClick={onToggleSubmenu}
          className={cn(
            baseClasses,
            stateClasses[state],
            isCollapsed && "justify-center"
          )}
          title={isCollapsed ? item.label : undefined}
        >
          <Icon className="size-5 shrink-0" />

          {!isCollapsed && (
            <>
              <span className="flex-1 text-left">{item.label}</span>
              <ChevronDownIcon
                className={cn(
                  "size-4 transition-transform duration-300 shrink-0",
                  isExpanded ? "rotate-180" : ""
                )}
              />
            </>
          )}

          {/* Hover tooltip for collapsed state */}
          {isCollapsed && (
            <div className="absolute left-full ml-2 hidden group-hover:block bg-sidebar-accent text-sidebar-accent-foreground px-2 py-1 rounded text-xs whitespace-nowrap z-50 flex items-center gap-1">
              <span>{item.label}</span>
              <ChevronRightIcon className="size-3" />
            </div>
          )}
        </button>
      )}
    </>
  )
}
