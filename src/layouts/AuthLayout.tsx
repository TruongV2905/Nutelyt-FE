import { Outlet } from "react-router-dom"
import { Logo } from "@/components/common/Logo"

export default function AuthLayout() {
  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-background px-4">
      {/* Nền gradient nhẹ theo màu thương hiệu, thay cho nền xám phẳng trước đây */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,var(--accent),transparent)]" />
      <div className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 size-96 rounded-full bg-secondary/10 blur-3xl" />

      <div className="relative w-full max-w-sm space-y-8">
        <div className="flex justify-center">
          <Logo className="text-foreground" />
        </div>
        <Outlet />
        <p className="text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Nutelyt — Hệ thống quản trị nội bộ
        </p>
      </div>
    </div>
  )
}
