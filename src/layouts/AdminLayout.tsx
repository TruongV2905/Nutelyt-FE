import { Outlet, useLocation } from "react-router-dom"
import { useState } from "react"
import { MenuIcon } from "lucide-react"
import { Sidebar } from "@/components/Sidebar"
import { ROUTE } from "@/models/routePath"

const PAGE_TITLE: Record<string, string> = {
  [ROUTE.ADMIN_DASHBOARD]: "Tổng quan",
  [ROUTE.ADMIN_USERS]: "Người dùng",
  [ROUTE.ADMIN_DIETS]: "Chế độ ăn",
  [ROUTE.ADMIN_HEALTH_GOALS]: "Mục tiêu sức khỏe",
  [ROUTE.ADMIN_MEDICAL_CONDITIONS]: "Bệnh lý",
  [ROUTE.ADMIN_ALLERGIES]: "Dị ứng",
  [ROUTE.ADMIN_FOODS]: "Thực phẩm",
  [ROUTE.ADMIN_RECIPES]: "Công thức",
  [ROUTE.ADMIN_NUTRITION]: "Dinh dưỡng",
  [ROUTE.ADMIN_NUTRIENT_RULES]: "Quy tắc dinh dưỡng",
}

export default function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const location = useLocation()

  // Đóng sidebar mobile mỗi khi điều hướng sang trang khác — điều chỉnh ngay trong lúc
  // render (thay vì useEffect) khi pathname đổi, tránh vòng render thừa.
  const [prevPathname, setPrevPathname] = useState(location.pathname)
  if (location.pathname !== prevPathname) {
    setPrevPathname(location.pathname)
    if (isMobileOpen) setIsMobileOpen(false)
  }

  const pageTitle = location.pathname.startsWith(`${ROUTE.ADMIN_USERS}/`)
    ? "Chi tiết người dùng"
    : PAGE_TITLE[location.pathname] ?? "Nutelyt Admin"

  return (
    <div className="flex min-h-svh bg-background">
      {/* New Modern Sidebar */}
      <Sidebar
        onCollapsedChange={setIsCollapsed}
        mobileOpen={isMobileOpen}
        onMobileOpenChange={setIsMobileOpen}
      />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          isCollapsed ? "lg:ml-20" : "lg:ml-64"
        }`}
      >
        {/* Header */}
        <header className="sticky top-0 z-20 h-14 border-b border-border bg-card px-4 lg:px-6 flex items-center gap-3">
          <button
            onClick={() => setIsMobileOpen(true)}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground lg:hidden"
            aria-label="Mở menu điều hướng"
          >
            <MenuIcon className="size-5" />
          </button>
          <div className="text-sm font-medium text-muted-foreground">{pageTitle}</div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
