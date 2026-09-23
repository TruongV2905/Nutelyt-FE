import {
  LayoutDashboardIcon,
  UsersIcon,
  BarChart3Icon,
  ShoppingBagIcon,
  SettingsIcon,
  ChevronDownIcon,
} from "lucide-react"
import { SidebarMenuItem } from "./SidebarMenuItem"
import { useState } from "react"
import { cn } from "cn"

interface SidebarMenuProps {
  isCollapsed?: boolean
  onItemClick?: () => void
}

export interface MenuItem {
  id: string
  label: string
  icon: any
  href?: string
  badge?: string | number
  submenu?: MenuItem[]
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: "dashboard",
    label: "Tổng quan",
    icon: LayoutDashboardIcon,
    href: "/admin/dashboard",
  },
  {
    id: "users",
    label: "Người dùng",
    icon: UsersIcon,
    href: "/admin/users",
    badge: "12",
  },
  {
    id: "analytics",
    label: "Phân tích",
    icon: BarChart3Icon,
    href: "/admin/analytics",
  },
  {
    id: "products",
    label: "Sản phẩm",
    icon: ShoppingBagIcon,
    submenu: [
      { id: "products-all", label: "Tất cả sản phẩm", icon: ShoppingBagIcon, href: "/admin/products" },
      { id: "products-add", label: "Thêm sản phẩm", icon: ShoppingBagIcon, href: "/admin/products/add" },
      { id: "products-categories", label: "Danh mục", icon: ShoppingBagIcon, href: "/admin/products/categories" },
    ],
  },
  {
    id: "settings",
    label: "Cài đặt",
    icon: SettingsIcon,
    href: "/admin/settings",
  },
]

export function SidebarMenu({ isCollapsed, onItemClick }: SidebarMenuProps) {
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null)

  const handleToggleSubmenu = (menuId: string) => {
    setExpandedMenu(expandedMenu === menuId ? null : menuId)
  }

  return (
    <div className="space-y-1">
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
            <div className="mt-1 space-y-1 pl-2 border-l border-sidebar-accent/30">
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
