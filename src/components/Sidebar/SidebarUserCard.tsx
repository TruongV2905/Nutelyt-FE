import { useRef, useState } from "react"
import { createPortal } from "react-dom"
import { LogOutIcon } from "lucide-react"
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
import { cn } from "cn"
import type { SidebarUserCardProps } from "./types"

// Extract user email prefix safely
const extractUserName = (email?: string): string => {
  if (!email) return "User"
  return email.split("@")[0] || "User"
}

// Extract user initial
const extractUserInitial = (email?: string): string => {
  return (email?.[0] || "A").toUpperCase()
}

export function SidebarUserCard({ isCollapsed }: SidebarUserCardProps) {
  const user = useAppSelector((state) => state.user.user)
  const handleLogout = useLogout()

  const userEmail = user?.email ?? ""
  const userName = extractUserName(userEmail)
  const userInitial = extractUserInitial(userEmail)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number } | null>(null)

  // Cùng cách làm với SidebarMenuItem: render qua Portal + position: fixed để tooltip
  // không bị cắt bởi overflow của sidebar, và bỏ `title` gốc của trình duyệt (từng đặt
  // trên nút) vì nó chồng/che lên tooltip tùy chỉnh này.
  function handleMouseEnter() {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return
    setTooltipPos({ top: rect.top + rect.height / 2, left: rect.right + 12 })
  }

  function handleMouseLeave() {
    setTooltipPos(null)
  }

  const dropdownContent = (
    <>
      <DropdownMenuLabel className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">{userName}</span>
        <span className="text-xs text-muted-foreground truncate">{userEmail}</span>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        variant="destructive"
        onClick={handleLogout}
        className="cursor-pointer"
      >
        <LogOutIcon className="size-4 mr-2" />
        <span>Đăng xuất</span>
      </DropdownMenuItem>
    </>
  )

  if (isCollapsed) {
    const tooltip = tooltipPos
      ? createPortal(
          <div
            role="tooltip"
            style={{ position: "fixed", top: tooltipPos.top, left: tooltipPos.left, transform: "translateY(-50%)" }}
            className="z-50 whitespace-nowrap rounded-lg bg-sidebar-accent px-3 py-2 text-xs text-sidebar-accent-foreground shadow-lg pointer-events-none"
          >
            <div className="font-semibold">{userName}</div>
            <div className="text-sidebar-accent-foreground/80 text-xs">{userEmail}</div>
          </div>,
          document.body,
        )
      : null

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            ref={triggerRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className={cn(
              "w-full flex justify-center items-center",
              "p-2 rounded-lg transition-all duration-200",
              "hover:bg-sidebar-accent/40",
              "outline-none focus-visible:ring-2 focus-visible:ring-sidebar-primary/50"
            )}
            aria-label={`User menu: ${userName}`}
          >
            <Avatar className="size-9 border-2 border-sidebar-primary flex-shrink-0">
              <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground font-semibold">
                {userInitial}
              </AvatarFallback>
            </Avatar>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          {dropdownContent}
        </DropdownMenuContent>
        {tooltip}
      </DropdownMenu>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={cn(
            "w-full flex items-center gap-3",
            "px-3 py-2.5 rounded-lg transition-all duration-200",
            "hover:bg-sidebar-accent/30",
            "outline-none focus-visible:ring-2 focus-visible:ring-sidebar-primary/50"
          )}
          aria-label={`User menu: ${userName}`}
        >
          <Avatar className="size-9 border-2 border-sidebar-primary flex-shrink-0">
            <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground font-semibold">
              {userInitial}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 text-left">
            <p className="text-xs font-semibold text-sidebar-foreground truncate leading-4">
              {userName}
            </p>
            <p className="text-xs text-sidebar-foreground/60 truncate leading-4">
              {userEmail}
            </p>
          </div>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {dropdownContent}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
