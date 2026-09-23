import { Outlet, useLocation } from "react-router-dom"
import { Sidebar } from "@/components/Sidebar"
import { useState } from "react"

export default function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const location = useLocation()

  return (
    <div className="flex min-h-svh bg-background">
      {/* New Modern Sidebar */}
      <Sidebar onCollapsedChange={setIsCollapsed} />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          isCollapsed ? "lg:ml-20" : "lg:ml-64"
        }`}
      >
        {/* Header */}
        <header className="sticky top-0 z-20 h-14 border-b border-border bg-card px-4 lg:px-6 flex items-center justify-between">
          <div className="text-sm font-medium text-muted-foreground">
            {location.pathname.split("/").pop() || "Dashboard"}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
