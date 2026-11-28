import { useState } from "react"
import { Link, useParams, useSearchParams } from "react-router-dom"
import { ArrowLeftIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/common/PageHeader"
import { ErrorState } from "@/components/common/DataState"
import { UserAnalyticsPanel } from "@/features/admin-users/UserAnalyticsPanel"
import { ROUTE } from "@/models/routePath"

const VALID_DAYS = new Set([7, 14, 30, 60, 90])

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const rawDays = Number(searchParams.get("days") ?? 30)
  const initialDays = Number.isFinite(rawDays) && rawDays >= 1 && rawDays <= 90 ? rawDays : 30
  const [days, setDays] = useState(VALID_DAYS.has(initialDays) ? initialDays : 30)

  function handleDaysChange(nextDays: number) {
    setDays(nextDays)
    const next = new URLSearchParams(searchParams)
    next.set("days", String(nextDays))
    setSearchParams(next, { replace: true })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Chi tiết & Tần suất sử dụng người dùng"
        description="Theo dõi gói membership, chỉ số sử dụng ứng dụng, AI chat và các biểu đồ hoạt động theo ngày/giờ."
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link to={ROUTE.ADMIN_USERS}>
              <ArrowLeftIcon className="size-4" />
              Quay lại danh sách
            </Link>
          </Button>
        }
      />

      {!id ? (
        <ErrorState
          title="Thiếu mã người dùng"
          description="Vui lòng chọn một người dùng từ danh sách để xem thống kê."
        />
      ) : (
        <UserAnalyticsPanel userId={id} days={days} onDaysChange={handleDaysChange} />
      )}
    </div>
  )
}
