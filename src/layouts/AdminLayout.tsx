import { NavLink, Outlet } from "react-router-dom"
import {
  Apple,
  LayoutDashboardIcon,
  LogOutIcon,
  ShieldAlertIcon,
  SproutIcon,
  TargetIcon,
  UsersIcon,
} from "lucide-react"
import { Logo } from "@/components/common/Logo"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAppSelector } from "@/redux/hooks"
import { useLogout } from "@/features/auth/useLogout"
import { ROUTE } from "@/models/routePath"
import { cn } from "cn"

const NAV_ITEMS = [
  { to: ROUTE.ADMIN_DASHBOARD, label: "Tổng quan", icon: LayoutDashboardIcon, end: true },
  { to: ROUTE.ADMIN_USERS, label: "Người dùng", icon: UsersIcon },
  { to: ROUTE.ADMIN_DIETS, label: "Chế độ ăn", icon: Apple },
  { to: ROUTE.ADMIN_HEALTH_GOALS, label: "Mục tiêu sức khỏe", icon: TargetIcon },
  { to: ROUTE.ADMIN_MEDICAL_CONDITIONS, label: "Bệnh lý", icon: ShieldAlertIcon },
  { to: ROUTE.ADMIN_ALLERGIES, label: "Dị ứng", icon: SproutIcon },
]

export default function AdminLayout() {
  const user = useAppSelector((state) => state.user.user)
  const handleLogout = useLogout()

  return (
    <div className="flex min-h-svh bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-sidebar text-sidebar-foreground lg:flex">
        <div className="flex h-14 items-center border-b border-sidebar-border px-4">
          <Logo className="text-sidebar-foreground" variant="text" withLabel={false} />
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                )
              }
            >
              <Icon className="size-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-h-svh w-full flex-col lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card px-4">
          <div className="flex items-center gap-2 lg:hidden">
            <Logo />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 outline-none hover:bg-muted">
                <Avatar className="size-8">
                  <AvatarFallback>{(user?.email ?? "A").slice(0, 1).toUpperCase()}</AvatarFallback>
                </Avatar>
                <span className="hidden text-sm font-medium sm:inline">{user?.email}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{user?.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                  <LogOutIcon />
                  Đăng xuất
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
