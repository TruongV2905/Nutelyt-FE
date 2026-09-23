import { useState, useEffect, useCallback } from "react"
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react"
import { SidebarMenu } from "./SidebarMenu"
import { SidebarUserCard } from "./SidebarUserCard"
import { Logo } from "@/components/common/Logo"
import type { SidebarProps } from "./types"

export function Sidebar({ className, onCollapsedChange }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const handleToggleCollapse = useCallback(() => {
    const newState = !isCollapsed
    setIsCollapsed(newState)
    onCollapsedChange?.(newState)
  }, [isCollapsed, onCollapsedChange])

  const handleCloseMobile = useCallback(() => {
    setIsMobileOpen(false)
  }, [])

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ESC to close mobile sidebar
      if (e.key === "Escape" && isMobileOpen) {
        setIsMobileOpen(false)
      }
      // Ctrl+B to toggle collapse (desktop only)
      if (e.ctrlKey && e.key === "b") {
        e.preventDefault()
        handleToggleCollapse()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isMobileOpen, handleToggleCollapse])

  return (
    <>
      {/* Overlay for Mobile */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden transition-opacity duration-300"
          onClick={handleCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex flex-col bg-sidebar text-sidebar-foreground transition-all duration-300 ease-in-out",
          isCollapsed ? "w-20" : "w-64",
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          className
        )}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Header - Logo & Collapse Button */}
        <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4 flex-shrink-0">
          <div className={cn(
            "transition-all duration-300 overflow-hidden",
            isCollapsed ? "w-0" : "w-auto"
          )}>
            <Logo
              className="transition-opacity duration-300"
              variant="main"
              withLabel={false}
            />
          </div>

          {/* Collapse Toggle - Desktop Only */}
          <button
            onClick={handleToggleCollapse}
            className="hidden lg:flex items-center justify-center size-8 rounded-lg hover:bg-sidebar-accent/50 transition-colors flex-shrink-0"
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={isCollapsed ? "Expand (Ctrl+B)" : "Collapse (Ctrl+B)"}
          >
            {isCollapsed ? (
              <ChevronRightIcon className="size-5" />
            ) : (
              <ChevronLeftIcon className="size-5" />
            )}
          </button>

          {/* Mobile Close Button */}
          <button
            onClick={handleCloseMobile}
            className="lg:hidden flex items-center justify-center size-8 rounded-lg hover:bg-sidebar-accent/50 transition-colors flex-shrink-0"
            aria-label="Close sidebar"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-2 py-4" role="menubar">
          <SidebarMenu isCollapsed={isCollapsed} onItemClick={handleCloseMobile} />
        </nav>

        {/* User Card & Logout */}
        <div className="border-t border-sidebar-border p-2 flex-shrink-0">
          <SidebarUserCard isCollapsed={isCollapsed} />
        </div>
      </aside>
    </>
  )
}
