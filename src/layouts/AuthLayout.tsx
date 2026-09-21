import { Outlet } from "react-router-dom"
import { Logo } from "@/components/common/Logo"

export default function AuthLayout() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex justify-center">
          <Logo className="text-foreground" />
        </div>
        <Outlet />
      </div>
    </div>
  )
}
