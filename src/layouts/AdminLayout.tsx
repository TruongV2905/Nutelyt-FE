import { Outlet, useLocation } from "react-router-dom"
import { useState } from "react"
import {
  MenuIcon,
  LayoutDashboardIcon,
  UsersIcon,
  Apple,
  TargetIcon,
  ShieldAlertIcon,
  SproutIcon,
  CarrotIcon,
  BookOpenIcon,
  AtomIcon,
  ScaleIcon,
  type LucideIcon,
} from "lucide-react"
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

// Cùng bộ icon với SidebarMenu để thanh header trên cùng nhất quán với mục đang chọn ở sidebar.
const PAGE_ICON: Record<string, LucideIcon> = {
  [ROUTE.ADMIN_DASHBOARD]: LayoutDashboardIcon,
  [ROUTE.ADMIN_USERS]: UsersIcon,
  [ROUTE.ADMIN_DIETS]: Apple,
  [ROUTE.ADMIN_HEALTH_GOALS]: TargetIcon,
  [ROUTE.ADMIN_MEDICAL_CONDITIONS]: ShieldAlertIcon,
  [ROUTE.ADMIN_ALLERGIES]: SproutIcon,
  [ROUTE.ADMIN_FOODS]: CarrotIcon,
  [ROUTE.ADMIN_RECIPES]: BookOpenIcon,
  [ROUTE.ADMIN_NUTRITION]: AtomIcon,
  [ROUTE.ADMIN_NUTRIENT_RULES]: ScaleIcon,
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


  const isUserDetail = location.pathname.startsWith(`${ROUTE.ADMIN_USERS}/`)
  const pageTitle = isUserDetail
    ? "Chi tiết người dùng"
    : PAGE_TITLE[location.pathname] ?? "Nutelyt Admin"
  const PageIcon = isUserDetail
    ? UsersIcon
    : PAGE_ICON[location.pathname] ?? LayoutDashboardIcon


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
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border/70 bg-card px-4 lg:px-6">
          <button
            onClick={() => setIsMobileOpen(true)}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground lg:hidden"
            aria-label="Mở menu điều hướng"
          >
            <MenuIcon className="size-5" />
          </button>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              <PageIcon className="size-4" />
            </span>
            <div className="flex min-w-0 items-baseline gap-1.5">
              <span className="hidden text-sm text-muted-foreground sm:inline">Quản trị</span>
              <span className="hidden text-muted-foreground/40 sm:inline">/</span>
              <span className="truncate text-sm font-medium text-foreground">{pageTitle}</span>
            </div>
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
