import { Link, useLocation } from "react-router-dom"
import { ChevronDownIcon, ChevronRightIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "cn"
import type { MenuItem, SidebarMenuItemProps } from "./types"

// Normalize path for accurate active state comparison
const normalizePath = (path: string): string => {
  return path.toLowerCase().replace(/\/$/, "") || "/"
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

  // Normalize both paths for accurate comparison
  const isActive = item.href
    ? normalizePath(location.pathname) === normalizePath(item.href)
    : false
  const hasSubmenu = item.submenu && item.submenu.length > 0

  const baseClasses =
    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 relative group outline-none focus-visible:ring-2 focus-visible:ring-sidebar-primary/50"

  const stateClasses = {
    default: "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground",
    active: "bg-sidebar-primary text-sidebar-primary-foreground shadow-md hover:bg-sidebar-primary hover:shadow-lg",
    submenu: "text-sidebar-foreground/60 hover:bg-sidebar-accent/25 hover:text-sidebar-foreground",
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
          aria-current={isActive ? "page" : undefined}
        >
          <Icon className={cn(
            "size-5 shrink-0 transition-all",
            isActive && "brightness-110"
          )} />

          {!isCollapsed && (
            <>
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge && (
                <Badge
                  className={cn(
                    "ml-auto size-6 flex items-center justify-center p-0 text-xs font-semibold shrink-0",
                    isActive
                      ? "bg-sidebar-primary-foreground text-sidebar-primary"
                      : "bg-sidebar-accent text-sidebar-accent-foreground"
                  )}
                >
                  {item.badge}
                </Badge>
              )}
            </>
          )}

          {/* Hover tooltip for collapsed state */}
          {isCollapsed && (
            <div className="absolute left-full ml-3 hidden group-hover:block bg-sidebar-accent text-sidebar-accent-foreground px-3 py-2 rounded-lg text-xs whitespace-nowrap z-50 shadow-lg pointer-events-none">
              <div>{item.label}</div>
              {item.badge && <div className="text-sidebar-accent-foreground/70">({item.badge})</div>}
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
          aria-expanded={isExpanded}
          aria-label={item.label}
          type="button"
        >
          <Icon className="size-5 shrink-0 transition-all" />

          {!isCollapsed && (
            <>
              <span className="flex-1 text-left truncate">{item.label}</span>
              <ChevronDownIcon
                className={cn(
                  "size-5 transition-transform duration-300 shrink-0",
                  isExpanded ? "rotate-180" : ""
                )}
                aria-hidden="true"
              />
            </>
          )}

          {/* Hover tooltip for collapsed state */}
          {isCollapsed && (
            <div className="absolute left-full ml-3 hidden group-hover:block bg-sidebar-accent text-sidebar-accent-foreground px-3 py-2 rounded-lg text-xs whitespace-nowrap z-50 shadow-lg pointer-events-none flex items-center gap-2">
              <span>{item.label}</span>
              <ChevronRightIcon className="size-4" aria-hidden="true" />
            </div>
          )}
        </button>
      )}
    </>
  )
}
