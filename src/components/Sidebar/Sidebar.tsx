import { useState, useEffect, useCallback } from "react"
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { SidebarMenu } from "./SidebarMenu"
import { SidebarUserCard } from "./SidebarUserCard"
import { Logo } from "@/components/common/Logo"
import type { SidebarProps } from "./types"

// mobileOpen do component cha (AdminLayout) điều khiển hoàn toàn — sidebar chỉ tự đóng
// (Escape, click overlay, click 1 mục menu), không tự mở được vì không còn nút nào trong
// chính nó có thể set true; nút mở (hamburger) nằm ở header của AdminLayout.
export function Sidebar({ className, onCollapsedChange, mobileOpen = false, onMobileOpenChange }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)

  const handleToggleCollapse = useCallback(() => {
    const newState = !isCollapsed
    setIsCollapsed(newState)
    onCollapsedChange?.(newState)
  }, [isCollapsed, onCollapsedChange])

  const handleCloseMobile = useCallback(() => {
    onMobileOpenChange?.(false)
  }, [onMobileOpenChange])

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ESC to close mobile sidebar
      if (e.key === "Escape" && mobileOpen) {
        onMobileOpenChange?.(false)
      }
      // Ctrl+B to toggle collapse (desktop only)
      if (e.ctrlKey && e.key === "b") {
        e.preventDefault()
        handleToggleCollapse()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [mobileOpen, onMobileOpenChange, handleToggleCollapse])

  return (
    <>
      {/* Overlay for Mobile */}
      {mobileOpen && (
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
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          className
        )}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Header - Logo & Collapse Button */}
        <div
          className={cn(
            "flex h-16 items-center justify-between border-b border-sidebar-border transition-[padding] duration-300 flex-shrink-0",
            isCollapsed ? "px-2" : "px-4",
          )}
        >
          <div className="flex min-w-0 items-center overflow-hidden">
            {isCollapsed ? (
              <Logo
                key="icon"
                className="shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.25)]"
                variant="icon"
                withLabel={false}
              />
            ) : (
              <Logo
                key="main"
                className="shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.2)]"
                variant="main"
                withLabel={false}
              />
            )}
          </div>

          {/* Collapse Toggle - Desktop Only */}
          <button
            onClick={handleToggleCollapse}
            className="hidden lg:flex items-center justify-center size-8 rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors flex-shrink-0"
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
        <nav className="flex-1 overflow-x-hidden overflow-y-auto px-2 py-4" role="menubar">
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
