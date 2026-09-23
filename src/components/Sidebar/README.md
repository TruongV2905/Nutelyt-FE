# Sidebar Component

Một Sidebar component hiện đại, tối giản và dễ tùy biến cho Admin Dashboard.

## 📋 Tính năng

- ✅ **Collapse/Expand**: Sidebar có thể thu gọn với nút toggle
- ✅ **Responsive**: Tự động ẩn trên mobile và hiển thị hamburger menu
- ✅ **Dark/Light Mode**: Hỗ trợ cả hai theme
- ✅ **Submenu**: Hỗ trợ menu con với accordion
- ✅ **Active State**: Highlight menu item đang hoạt động
- ✅ **Badge**: Hiển thị số lượng (ví dụ: số user mới)
- ✅ **User Card**: Thẻ người dùng với avatar và logout button
- ✅ **Smooth Animations**: Transition mượt mà

## 🚀 Cách sử dụng

### Basic Usage

```tsx
import { Sidebar } from "@/components/Sidebar"

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 pl-64">
        {/* Main content */}
      </main>
    </div>
  )
}
```

### Với Callback

```tsx
import { Sidebar } from "@/components/Sidebar"
import { useState } from "react"

export default function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar 
        onCollapsedChange={(collapsed) => setIsCollapsed(collapsed)}
      />
      <main className={`flex-1 transition-all ${isCollapsed ? "pl-20" : "pl-64"}`}>
        {/* Main content */}
      </main>
    </div>
  )
}
```

## 🎨 Tùy biến Menu Items

Chỉnh sửa file `SidebarMenu.tsx` để thay đổi menu items:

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
    badge: "12", // Optional: hiển thị badge
  },
  {
    id: "products",
    label: "Sản phẩm",
    icon: ShoppingBagIcon,
    submenu: [
      { 
        id: "products-all", 
        label: "Tất cả sản phẩm", 
        icon: ShoppingBagIcon, 
        href: "/admin/products" 
      },
      // Thêm submenu items...
    ],
  },
  // Thêm menu items khác...
]
```

## 🎯 Component Structure

```
Sidebar/
├── Sidebar.tsx              # Main component (collapse, mobile toggle)
├── SidebarMenu.tsx          # Menu container & menu items logic
├── SidebarMenuItem.tsx      # Individual menu item component
├── SidebarUserCard.tsx      # User info & logout button
├── index.ts                 # Exports
└── README.md                # Documentation
```

## 🎨 Styling & Colors

Component sử dụng Tailwind CSS variables từ `index.css`:

```css
--sidebar: #006D37              /* Sidebar background */
--sidebar-foreground: #FFFFFF   /* Sidebar text */
--sidebar-primary: #27AE60      /* Active item color */
--sidebar-accent: #1B5E38       /* Hover state */
```

Để thay đổi màu, chỉnh sửa trong `index.css`:

```css
:root {
  --sidebar: #006D37;
  --sidebar-primary: #27AE60;
  --sidebar-accent: #1B5E38;
  /* ... */
}
```

## 📱 Responsive Behavior

- **Desktop (≥1024px)**: Sidebar full width với collapse button
- **Mobile/Tablet (<1024px)**: Hamburger menu, overlay khi open

## 🎭 States

### Menu Item States
- **Default**: Normal menu item
- **Active**: Highlight khi URL match
- **Hover**: Subtle background change
- **Submenu**: Nested items với left border

### Sidebar States
- **Expanded**: Full width (w-64)
- **Collapsed**: Narrow width (w-20)
- **Mobile**: Overlay sidebar với hamburger toggle

## ♿ Accessibility

- ✅ ARIA labels cho toggle buttons
- ✅ Keyboard navigation support
- ✅ Tooltip trên collapsed state
- ✅ Semantic HTML structure

## 🔧 Dependencies

- `react-router-dom`: Navigation
- `lucide-react`: Icons
- `tailwindcss`: Styling
- `shadcn/ui`: UI components (Button, Badge, etc.)

## 📝 Example: Full Admin Layout

```tsx
import { Sidebar } from "@/components/Sidebar"
import { Outlet } from "react-router-dom"
import { useState } from "react"

export default function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <Sidebar onCollapsedChange={setIsCollapsed} />

      {/* Main Content */}
      <div className={`flex-1 flex flex-col transition-all ${
        isCollapsed ? "lg:ml-20" : "lg:ml-64"
      }`}>
        {/* Header */}
        <header className="h-16 border-b border-border bg-card px-6 flex items-center">
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
```

## 🎯 Tips & Tricks

1. **Dynamic Badges**: Update badge values từ API
   ```tsx
   badge: userCount.toString()
   ```

2. **Permission-based Menu**: Conditionally show menu items
   ```tsx
   const MENU_ITEMS = user?.isAdmin ? ADMIN_MENU : USER_MENU
   ```

3. **Sticky Position**: Giữ sidebar cố định khi scroll
   - Hiện tại sử dụng `fixed`, có thể đổi thành `sticky`

4. **Custom Colors**: Thay đổi color scheme bằng CSS variables

## 🐛 Troubleshooting

**Sidebar không hiện**: Kiểm tra z-index, có thể bị cover bởi content

**Mobile menu không open**: Kiểm tra lg breakpoint class

**Icons không show**: Đảm bảo lucide-react installed

---

Chúc bạn sử dụng thư viện này! 🎉
