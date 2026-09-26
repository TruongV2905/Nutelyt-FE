# 📖 Ví dụ sử dụng Sidebar Component

## 1️⃣ Basic Example - Cách sử dụng đơn giản

```tsx
// pages/admin/Dashboard.tsx
import { Sidebar } from "@/components/Sidebar"
import { Outlet } from "react-router-dom"

export default function AdminDashboard() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 pl-64 lg:pl-64">
        <Outlet />
      </main>
    </div>
  )
}
```

## 2️⃣ With Collapse Support

```tsx
// layouts/AdminLayout.tsx
import { Sidebar } from "@/components/Sidebar"
import { Outlet } from "react-router-dom"
import { useState } from "react"

export default function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar onCollapsedChange={setIsCollapsed} />
      
      {/* Main content adjusts when sidebar collapses */}
      <div className={`flex-1 transition-all ${isCollapsed ? "lg:ml-20" : "lg:ml-64"}`}>
        <header className="h-14 border-b border-border bg-card px-6">
          <h1 className="text-lg font-bold">Admin Dashboard</h1>
        </header>
        
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
```

## 3️⃣ With Dark Mode Support

```tsx
// layouts/AdminLayout.tsx
import { Sidebar } from "@/components/Sidebar"
import { Outlet } from "react-router-dom"
import { useTheme } from "@/hooks/useTheme"

export default function AdminLayout() {
  const { isDark } = useTheme()

  return (
    <div className={`flex min-h-screen ${isDark ? "dark" : ""}`}>
      <Sidebar />
      <main className="flex-1 pl-64">
        <Outlet />
      </main>
    </div>
  )
}
```

## 4️⃣ Customizing Menu Items

### Thêm menu item mới:

```tsx
// src/components/Sidebar/SidebarMenu.tsx
import {
  LayoutDashboardIcon,
  UsersIcon,
  ShoppingBagIcon,
  Apple,
  TargetIcon,
  ShieldAlertIcon,
  SproutIcon,
  BarChart3Icon,
  SettingsIcon,
} from "lucide-react"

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
    badge: "12", // Badge showing new users
  },
  {
    id: "diets",
    label: "Chế độ ăn",
    icon: Apple,
    href: "/admin/diets",
  },
  {
    id: "health-goals",
    label: "Mục tiêu sức khỏe",
    icon: TargetIcon,
    href: "/admin/health-goals",
  },
  {
    id: "medical-conditions",
    label: "Bệnh lý",
    icon: ShieldAlertIcon,
    href: "/admin/medical-conditions",
  },
  {
    id: "allergies",
    label: "Dị ứng",
    icon: SproutIcon,
    href: "/admin/allergies",
  },
  {
    id: "analytics",
    label: "Phân tích",
    icon: BarChart3Icon,
    href: "/admin/analytics",
  },
  {
    id: "settings",
    label: "Cài đặt",
    icon: SettingsIcon,
    href: "/admin/settings",
  },
]
```

## 5️⃣ With Submenu

### Menu item với submenu:

```tsx
const MENU_ITEMS: MenuItem[] = [
  {
    id: "dashboard",
    label: "Tổng quan",
    icon: LayoutDashboardIcon,
    href: "/admin/dashboard",
  },
  {
    id: "products",
    label: "Sản phẩm",
    icon: ShoppingBagIcon,
    // Không có href - sẽ trở thành accordion
    submenu: [
      {
        id: "products-all",
        label: "Tất cả sản phẩm",
        icon: ShoppingBagIcon,
        href: "/admin/products",
      },
      {
        id: "products-add",
        label: "Thêm sản phẩm",
        icon: PlusIcon,
        href: "/admin/products/add",
      },
      {
        id: "products-categories",
        label: "Danh mục",
        icon: FolderIcon,
        href: "/admin/products/categories",
      },
      {
        id: "products-inventory",
        label: "Kho hàng",
        icon: BoxIcon,
        href: "/admin/products/inventory",
      },
    ],
  },
  {
    id: "settings",
    label: "Cài đặt",
    icon: SettingsIcon,
    href: "/admin/settings",
  },
]
```

## 6️⃣ Dynamic Badge Values from API

```tsx
// src/components/Sidebar/SidebarMenu.tsx
import { useEffect, useState } from "react"
import { useAdminUsers } from "@/features/admin-users/adminUsers.resource"

export function SidebarMenu({ isCollapsed, onItemClick }: SidebarMenuProps) {
  const { data: usersData } = useAdminUsers({ page: 0, pageSize: 1 })
  
  // Update badge dynamically
  const dynamicMenuItems = MENU_ITEMS.map(item => ({
    ...item,
    badge: item.id === "users" ? usersData?.result?.total : item.badge,
  }))

  return (
    <div className="space-y-1">
      {dynamicMenuItems.map((item) => (
        <SidebarMenuItem
          key={item.id}
          item={item}
          isCollapsed={isCollapsed}
          onClick={onItemClick}
        />
      ))}
    </div>
  )
}
```

## 7️⃣ Permission-Based Menu Items

```tsx
// src/components/Sidebar/SidebarMenu.tsx
import { useAppSelector } from "@/redux/hooks"

export function SidebarMenu({ isCollapsed, onItemClick }: SidebarMenuProps) {
  const user = useAppSelector((state) => state.user.user)
  
  // Filter menu items based on user role
  const visibleMenuItems = MENU_ITEMS.filter(item => {
    if (item.id === "analytics" && user?.role !== "admin") {
      return false // Hide analytics from non-admin users
    }
    if (item.id === "settings" && user?.role !== "admin") {
      return false // Hide settings from non-admin users
    }
    return true
  })

  return (
    <div className="space-y-1">
      {visibleMenuItems.map((item) => (
        <div key={item.id}>
          <SidebarMenuItem
            item={item}
            isCollapsed={isCollapsed}
            onToggleSubmenu={() => handleToggleSubmenu(item.id)}
            onClick={onItemClick}
          />
          {/* Render submenu if exists */}
        </div>
      ))}
    </div>
  )
}
```

## 8️⃣ Custom Styling via CSS Variables

```css
/* src/index.css */

:root {
  /* Sidebar Colors */
  --sidebar: #006D37;              /* Main background */
  --sidebar-foreground: #FFFFFF;   /* Text color */
  --sidebar-primary: #27AE60;      /* Active item background */
  --sidebar-primary-foreground: #FFFFFF;
  --sidebar-accent: #1B5E38;       /* Hover state */
  --sidebar-accent-foreground: #FFFFFF;
  --sidebar-border: #1B5E38;       /* Border color */
  --sidebar-ring: #27AE60;         /* Focus ring */
}

.dark {
  --sidebar: #1F2937;
  --sidebar-foreground: #F3F4F6;
  --sidebar-primary: #10B981;
  --sidebar-accent: #374151;
  --sidebar-accent-foreground: #F3F4F6;
  --sidebar-border: #4B5563;
}
```

## 9️⃣ Responsive Sidebar Example

```tsx
// Complete layout with responsive sidebar
import { Sidebar } from "@/components/Sidebar"
import { Outlet } from "react-router-dom"
import { useState } from "react"

export default function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar - handles its own responsiveness */}
      <Sidebar onCollapsedChange={setIsCollapsed} />

      {/* Main Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-20 h-16 border-b border-border bg-card shadow-sm">
          <div className="h-full px-6 flex items-center justify-between">
            <h1 className="text-lg font-semibold text-foreground">
              Admin Dashboard
            </h1>
            
            {/* Additional header controls */}
            <div className="flex items-center gap-4">
              {/* Notifications, settings, etc. */}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
```

## 🔟 With Breadcrumb Navigation

```tsx
import { Sidebar } from "@/components/Sidebar"
import { Outlet, useLocation } from "react-router-dom"

export default function AdminLayout() {
  const location = useLocation()
  
  const getBreadcrumbs = () => {
    const paths = location.pathname.split("/").filter(p => p)
    return paths.map((path, idx) => ({
      label: path.charAt(0).toUpperCase() + path.slice(1),
      path: "/" + paths.slice(0, idx + 1).join("/"),
    }))
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 pl-64">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 px-6 py-3 border-b border-border text-sm text-muted-foreground">
          {getBreadcrumbs().map((crumb, idx) => (
            <div key={crumb.path} className="flex items-center gap-2">
              <a href={crumb.path} className="hover:text-foreground">
                {crumb.label}
              </a>
              {idx < getBreadcrumbs().length - 1 && <span>/</span>}
            </div>
          ))}
        </div>

        {/* Content */}
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
```

---

✨ Những ví dụ này cho thấy tính linh hoạt của Sidebar component. Bạn có thể tùy chỉnh nó theo nhu cầu của project!
