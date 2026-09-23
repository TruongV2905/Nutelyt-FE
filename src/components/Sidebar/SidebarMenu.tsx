import {
  LayoutDashboardIcon,
  UsersIcon,
  Apple,
  TargetIcon,
  ShieldAlertIcon,
  SproutIcon,
  ChevronDownIcon,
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

          {/* Submenu Items */}
          {item.submenu && !isCollapsed && expandedMenu === item.id && (
            <div className="mt-2 ml-2 space-y-1 pl-3 border-l-2 border-sidebar-primary/30">
              {item.submenu.map((subitem) => (
                <SidebarMenuItem
                  key={subitem.id}
                  item={subitem}
                  isCollapsed={false}
                  isSubmenu={true}
                  onClick={onItemClick}
                />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
