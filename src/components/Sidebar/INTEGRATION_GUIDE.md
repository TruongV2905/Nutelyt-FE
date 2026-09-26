# 📚 Hướng dẫn Tích hợp Sidebar vào AdminLayout

## 1️⃣ Thay thế AdminLayout hiện tại

Mở file `src/layouts/AdminLayout.tsx` và thay thế bằng code sau:

```tsx
import { Outlet, useLocation } from "react-router-dom"
import { Sidebar } from "@/components/Sidebar"
import { useState } from "react"

export default function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const location = useLocation()

  return (
    <div className="flex min-h-svh bg-background">
      {/* Sidebar */}
      <Sidebar onCollapsedChange={setIsCollapsed} />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          isCollapsed ? "lg:ml-20" : "lg:ml-64"
        }`}
      >
        {/* Header */}
        <header className="sticky top-0 z-20 h-14 border-b border-border bg-card px-6 flex items-center justify-between">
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
```

## 2️⃣ Hoặc Keep Old Sidebar + Thêm New Sidebar

Nếu muốn giữ cấu trúc cũ, bạn có thể thay thế sidebar cũ bằng component mới:

```tsx
import { Outlet } from "react-router-dom"
import { Sidebar } from "@/components/Sidebar"

export default function AdminLayout() {
  return (
    <div className="flex min-h-svh bg-background">
      {/* New Sidebar Component */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex min-h-svh w-full flex-col lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card px-4">
          <div>
            {/* Logo cho mobile - nếu muốn */}
          </div>
          <div className="ml-auto">
            {/* Thêm các control khác ở đây */}
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
```

## 3️⃣ Tùy chỉnh Menu Items

Mở `src/components/Sidebar/SidebarMenu.tsx` và chỉnh sửa `MENU_ITEMS`:

```tsx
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
    badge: "12", // Số lượng user mới
  },
  {
    id: "diets",
    label: "Chế độ ăn",
    icon: AppleIcon,
    href: "/admin/diets",
  },
  {
    id: "health-goals",
    label: "Mục tiêu sức khỏe",
    icon: TargetIcon,
    href: "/admin/health-goals",
  },
  // ... thêm các menu items khác
]
```

## 4️⃣ Dynamic Badge Values

Để cập nhật badge từ API, sửa `SidebarMenu.tsx`:

```tsx
import { useEffect, useState } from "react"
import { useAdminUsers } from "@/features/admin-users/adminUsers.resource"

export function SidebarMenu({ isCollapsed, onItemClick }: SidebarMenuProps) {
  const { data: usersData } = useAdminUsers({ page: 0 })
  
  // Update menu items với dynamic badge
  const menuItems = MENU_ITEMS.map(item => ({
    ...item,
    badge: item.id === "users" ? usersData?.result?.total : item.badge
  }))

  // ... rest of component
}
```

## 5️⃣ Màu sắc tùy chỉnh

Chỉnh sửa màu sidebar trong `src/index.css`:

```css
:root {
  /* Sidebar Colors */
  --sidebar: #006D37;              /* Background */
  --sidebar-foreground: #FFFFFF;   /* Text */
  --sidebar-primary: #27AE60;      /* Active item */
  --sidebar-primary-foreground: #FFFFFF;
  --sidebar-accent: #1B5E38;       /* Hover state */
  --sidebar-accent-foreground: #FFFFFF;
  --sidebar-border: #1B5E38;       /* Border color */
  --sidebar-ring: #27AE60;         /* Focus ring */
}

.dark {
  --sidebar: #006D37;
  /* ... dark mode colors */
}
```

## 6️⃣ Thêm Icon mới

Import icon từ `lucide-react` và thêm vào menu:

```tsx
import {
  LayoutDashboardIcon,
  UsersIcon,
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
  },
  {
    id: "diets",
    label: "Chế độ ăn",
    icon: Apple,
    href: "/admin/diets",
  },
  // ... more items
]
```

## 7️⃣ Styling tweaks

### Adjust Sidebar width:

```tsx
// Trong Sidebar.tsx, thay đổi class:
isCollapsed ? "w-20" : "w-64"  // Mặc định
isCollapsed ? "w-16" : "w-72"  // Rộng hơn
```

### Adjust border style:

```tsx
// Trong SidebarMenu.tsx, thay đổi border-l:
border-l border-sidebar-accent/30  // Nhạt hơn
border-l-2 border-sidebar-primary  // Sắc hơn
```

### Adjust padding:

```tsx
// Trong SidebarMenuItem.tsx:
py-2.5  // Default
py-3    // Larger
py-2    // Compact
```

## 8️⃣ Performance Tips

1. **Memoize components** nếu có nhiều menu items:
   ```tsx
   import { memo } from "react"
   const SidebarMenuItem = memo(function SidebarMenuItem({ ... }) {
     // component code
   })
   ```

2. **Lazy load submenu**:
   ```tsx
   {item.submenu && !isCollapsed && expandedMenu === item.id && (
     // Render submenu
   )}
   ```

3. **Optimize re-renders**:
   ```tsx
   // Sử dụng useCallback cho handlers
   const handleToggleSubmenu = useCallback((menuId: string) => {
     setExpandedMenu(expandedMenu === menuId ? null : menuId)
   }, [expandedMenu])
   ```

## 🎯 Quick Integration Checklist

- [ ] Copy `src/components/Sidebar/` folder
- [ ] Update `src/layouts/AdminLayout.tsx`
- [ ] Test responsive behavior (desktop, tablet, mobile)
- [ ] Customize MENU_ITEMS với route của project
- [ ] Adjust màu sắc nếu cần
- [ ] Test dark mode
- [ ] Kiểm tra accessibility (keyboard navigation)

## 📱 Testing Responsive Design

```bash
# Open browser DevTools
# Test trên các breakpoints:
- Desktop: 1280px (lg breakpoint)
- Tablet: 768px (md breakpoint)  
- Mobile: 375px (sm breakpoint)

# Hoặc sử dụng browser's Device Emulation
```

## 🐛 Common Issues & Solutions

### Issue: Sidebar overlapping content
**Solution**: Thêm `pl-64 lg:pl-0` vào main content

### Issue: Mobile menu không close
**Solution**: Đảm bảo `handleCloseMobile` được gọi

### Issue: Active state không update
**Solution**: Kiểm tra route path match chính xác

### Issue: Icons không show
**Solution**: Đảm bảo lucide-react imported correctly

---

✅ Bạn đã sẵn sàng để tích hợp Sidebar component!
