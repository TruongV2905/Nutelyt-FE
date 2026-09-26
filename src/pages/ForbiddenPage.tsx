import { Link } from "react-router-dom"
import { ShieldXIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ROUTE } from "@/models/routePath"

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3 bg-background px-4 text-center">
      <ShieldXIcon className="size-10 text-destructive" />
      <h1 className="text-lg font-semibold">Bạn không có quyền truy cập</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        Trang quản trị chỉ dành cho tài khoản có quyền ADMIN.
      </p>
      <Button asChild>
        <Link to={ROUTE.LOGIN}>Về trang đăng nhập</Link>
      </Button>
    </div>
  )
}
