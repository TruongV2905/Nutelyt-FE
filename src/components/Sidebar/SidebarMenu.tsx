import {
  LayoutDashboardIcon,
  UsersIcon,
  Apple,
  TargetIcon,
  ShieldAlertIcon,
  SproutIcon,
  UtensilsIcon,
  CarrotIcon,
  BookOpenIcon,
  FlaskConicalIcon,
  ScaleIcon,
  AtomIcon,
} from "lucide-react"
import { SidebarMenuItem } from "./SidebarMenuItem"
import { useState } from "react"
import { cn } from "cn"
import { ROUTE } from "@/models/routePath"
import type { SidebarMenuProps, MenuItem } from "./types"

const MENU_ITEMS: MenuItem[] = [
  {
    id: "dashboard",
    label: "Tổng quan",
    icon: LayoutDashboardIcon,
    href: ROUTE.ADMIN_DASHBOARD,
  },
  {
    id: "users",
    label: "Người dùng",
    icon: UsersIcon,
    href: ROUTE.ADMIN_USERS,
  },
  {
    id: "diets",
    label: "Chế độ ăn",
    icon: Apple,
    href: ROUTE.ADMIN_DIETS,
  },
  {
    id: "health-goals",
    label: "Mục tiêu sức khỏe",
    icon: TargetIcon,
    href: ROUTE.ADMIN_HEALTH_GOALS,
  },
  {
    id: "medical-conditions",
    label: "Bệnh lý",
    icon: ShieldAlertIcon,
    href: ROUTE.ADMIN_MEDICAL_CONDITIONS,
  },
  {
    id: "allergies",
    label: "Dị ứng",
    icon: SproutIcon,
    href: ROUTE.ADMIN_ALLERGIES,
  },
  {
    id: "foods-recipes",
    label: "Ẩm thực",
    icon: UtensilsIcon,
    submenu: [
      { id: "foods", label: "Thực phẩm", icon: CarrotIcon, href: ROUTE.ADMIN_FOODS },
      { id: "recipes", label: "Công thức", icon: BookOpenIcon, href: ROUTE.ADMIN_RECIPES },
    ],
  },
  {
    id: "nutrition",
    label: "Dinh dưỡng",
    icon: FlaskConicalIcon,
    submenu: [
      { id: "nutrition-catalog", label: "Đơn vị & chất", icon: AtomIcon, href: ROUTE.ADMIN_NUTRITION },
      { id: "nutrient-rules", label: "Quy tắc dinh dưỡng", icon: ScaleIcon, href: ROUTE.ADMIN_NUTRIENT_RULES },
    ],
  },
]

export function SidebarMenu({ isCollapsed, onItemClick }: SidebarMenuProps) {
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null)

  const handleToggleSubmenu = (menuId: string) => {
    setExpandedMenu(expandedMenu === menuId ? null : menuId)
  }

  return (
    <div className="space-y-1.5">
      {MENU_ITEMS.map((item) => (
        <div key={item.id}>
          <SidebarMenuItem
            item={item}
            isCollapsed={isCollapsed}
            isExpanded={expandedMenu === item.id}
            onToggleSubmenu={() => handleToggleSubmenu(item.id)}
            onClick={onItemClick}
          />

          {/* Submenu Items — luôn đẩy các mục bên dưới xuống (giống hệt lúc mở rộng),
              chỉ khác là icon-only + căn giữa khi sidebar đang thu gọn. Dùng kỹ thuật
              grid-template-rows 0fr↔1fr để có animation trượt mở/đóng mượt (thay vì
              mount/unmount đột ngột như trước — đây là phần bị nhận xét là "thô"). */}
          {item.submenu && (
            <div
              className={cn(
                "grid transition-[grid-template-rows] duration-300 ease-in-out",
                expandedMenu === item.id ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <div
                  className={cn(
                    "space-y-1 transition-all duration-200 ease-in-out",
                    isCollapsed ? "mt-1.5" : "mt-2 ml-2 border-l-2 border-sidebar-primary/30 pl-3",
                    expandedMenu === item.id ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0",
                  )}
                >
                  {item.submenu.map((subitem) => (
                    <SidebarMenuItem
                      key={subitem.id}
                      item={subitem}
                      isCollapsed={isCollapsed}
                      isSubmenu={true}
                      onClick={onItemClick}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
