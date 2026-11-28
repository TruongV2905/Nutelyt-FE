import { Link, useLocation } from "react-router-dom"
import { createPortal } from "react-dom"
import { useRef, useState } from "react"
import { ChevronDownIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "cn"
import type { SidebarMenuItemProps } from "./types"

// Normalize path for accurate active state comparison
const normalizePath = (path: string): string => {
  return path.toLowerCase().replace(/\/$/, "") || "/"
}

export function SidebarMenuItem({
  item,
  isCollapsed,
  isSubmenu,
  isExpanded,
  onToggleSubmenu,
  onClick,
}: SidebarMenuItemProps) {
  const location = useLocation()
  const Icon = item.icon
  const triggerRef = useRef<HTMLAnchorElement & HTMLButtonElement>(null)
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number } | null>(null)

  // Normalize both paths for accurate comparison (hỗ trợ cả trang con /admin/users/:id)
  const isActive = item.href
    ? normalizePath(location.pathname) === normalizePath(item.href) ||
      (item.href !== "/admin" &&
        normalizePath(location.pathname).startsWith(`${normalizePath(item.href)}/`))
    : false
  const hasSubmenu = item.submenu && item.submenu.length > 0

  // Tooltip chỉ cần khi thu gọn và (với mục có submenu) chưa mở dropdown bên dưới.
  const showTooltip = Boolean(isCollapsed) && !isExpanded

  // Dùng React Portal render thẳng ra <body>, định vị bằng toạ độ thật (position: fixed)
  // thay vì absolute + group-hover bên trong <nav>. <nav> có overflow-y-auto để cuộn dọc
  // danh sách menu, nên bất kỳ phần tử nào "tràn" ra ngoài khung của nó (kể cả absolute)
  // đều bị trình duyệt CẮT/ẨN và tự sinh thanh cuộn ngang — đây là nguyên nhân tooltip cũ
  // bị chìm dưới nền chính và sidebar xuất hiện thanh kéo ngang không mong muốn.
  function handleMouseEnter() {
    if (!showTooltip) return
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return
    setTooltipPos({ top: rect.top + rect.height / 2, left: rect.right + 12 })
  }

  function handleMouseLeave() {
    setTooltipPos(null)
  }

  const baseClasses =
    // w-full bắt buộc: <button> không tự giãn hết chiều ngang theo display:flex như <a>/<div>
    // (form control dùng fit-content cho width:auto bất kể display), nếu thiếu sẽ lệch icon khi thu gọn sidebar.
    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 relative outline-none focus-visible:ring-2 focus-visible:ring-sidebar-primary/50"

  const stateClasses = {
    default: "text-sidebar-foreground/70 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground",
    active: "bg-sidebar-primary text-sidebar-primary-foreground shadow-md hover:bg-sidebar-primary hover:shadow-lg",
    submenu: "text-sidebar-foreground/60 hover:bg-sidebar-accent/25 hover:text-sidebar-foreground",
  }

  const state = isActive ? "active" : isSubmenu ? "submenu" : "default"

  // Gate lại bằng showTooltip tại thời điểm render (không chỉ lúc bắt sự kiện hover):
  // bấm mở dropdown không sinh ra mouseleave, nếu chỉ dựa vào tooltipPos thì tooltip
  // cũ sẽ đứng yên chồng lên dropdown vừa mở.
  const tooltip = tooltipPos && showTooltip
    ? createPortal(
        <div
          role="tooltip"
          style={{ position: "fixed", top: tooltipPos.top, left: tooltipPos.left, transform: "translateY(-50%)" }}
          className="z-50 whitespace-nowrap rounded-lg bg-sidebar-accent px-3 py-2 text-xs text-sidebar-accent-foreground shadow-lg pointer-events-none"
        >
          {item.label}
          {item.badge && <span className="ml-1 text-sidebar-accent-foreground/70">({item.badge})</span>}
        </div>,
        document.body,
      )
    : null

  return (
    <>
      {item.href && !hasSubmenu ? (
        <Link
          ref={triggerRef}
          to={item.href}
          onClick={onClick}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className={cn(
            baseClasses,
            stateClasses[state],
            isCollapsed && "justify-center"
          )}
          aria-label={isCollapsed ? item.label : undefined}
          aria-current={isActive ? "page" : undefined}
        >
          <Icon className={cn(
            "size-5 shrink-0 transition-all",
            isActive && "brightness-110"
          )} />

          {!isCollapsed && (
            <>
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge && (
                <Badge
                  className={cn(
                    "ml-auto size-6 flex items-center justify-center p-0 text-xs font-semibold shrink-0",
                    isActive
                      ? "bg-sidebar-primary-foreground text-sidebar-primary"
                      : "bg-sidebar-accent text-sidebar-accent-foreground"
                  )}
                >
                  {item.badge}
                </Badge>
              )}
            </>
          )}
        </Link>
      ) : (
        <button
          ref={triggerRef}
          onClick={onToggleSubmenu}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className={cn(
            baseClasses,
            stateClasses[state],
            isCollapsed && "justify-center"
          )}
          aria-expanded={isExpanded}
          aria-label={item.label}
          type="button"
        >
          <Icon className="size-5 shrink-0 transition-all" />

          {!isCollapsed && (
            <>
              <span className="flex-1 text-left truncate">{item.label}</span>
              <ChevronDownIcon
                className={cn(
                  "size-5 transition-transform duration-300 shrink-0",
                  isExpanded ? "rotate-180" : ""
                )}
                aria-hidden="true"
              />
            </>
          )}
        </button>
      )}

      {tooltip}
    </>
  )
}
