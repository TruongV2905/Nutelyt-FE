import { Link } from "react-router-dom"
import { CompassIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ROUTE } from "@/models/routePath"

export default function NotFoundPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3 bg-background px-4 text-center">
      <CompassIcon className="size-10 text-muted-foreground" />
      <h1 className="text-lg font-semibold">Không tìm thấy trang</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        Đường dẫn bạn truy cập không tồn tại.
      </p>
      <Button asChild>
        <Link to={ROUTE.ADMIN_DASHBOARD}>Về trang quản trị</Link>
      </Button>
    </div>
  )
}
