import { useState } from "react"
import { ChevronLeftIcon, ChevronRightIcon, MenuIcon, XIcon } from "lucide-react"
import { SidebarMenu } from "./SidebarMenu"
import { SidebarUserCard } from "./SidebarUserCard"
import { Logo } from "@/components/common/Logo"
import { cn } from "cn"

interface SidebarProps {
  className?: string
  onCollapsedChange?: (collapsed: boolean) => void
}

export function Sidebar({ className, onCollapsedChange }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const handleToggleCollapse = () => {
    const newState = !isCollapsed
    setIsCollapsed(newState)
    onCollapsedChange?.(newState)
  }

  const handleCloseMobile = () => {
    setIsMobileOpen(false)
  }

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed bottom-4 right-4 z-40 flex lg:hidden items-center justify-center size-12 rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl transition-shadow"
        aria-label="Toggle sidebar"
      >
        {isMobileOpen ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
      </button>

      {/* Overlay for Mobile */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={handleCloseMobile}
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
      >
        {/* Header - Logo & Collapse Button */}
        <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4">
          <Logo
            className={cn(
              "transition-opacity duration-300",
              isCollapsed ? "opacity-0" : "opacity-100"
            )}
            variant="compact"
            withLabel={false}
          />

          {/* Collapse Toggle - Desktop Only */}
          <button
            onClick={handleToggleCollapse}
            className="hidden lg:flex items-center justify-center size-8 rounded-lg hover:bg-sidebar-accent/50 transition-colors"
            aria-label="Toggle sidebar"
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
            className="lg:hidden flex items-center justify-center size-8 rounded-lg hover:bg-sidebar-accent/50 transition-colors"
            aria-label="Close sidebar"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <SidebarMenu isCollapsed={isCollapsed} onItemClick={handleCloseMobile} />
        </nav>

        {/* User Card & Logout */}
        <div className="border-t border-sidebar-border p-3">
          <SidebarUserCard isCollapsed={isCollapsed} />
        </div>
      </aside>
    </>
  )
}
