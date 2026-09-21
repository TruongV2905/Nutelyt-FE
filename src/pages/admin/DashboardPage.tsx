import { useState } from "react"
import { CalendarDaysIcon, CalendarRangeIcon, ReceiptTextIcon, TrendingUpIcon } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"
import { StatCard } from "@/components/common/StatCard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { formatMoney } from "@/utils/formatMoney"
import { formatDateTimeVietnam } from "@/utils/timeFeature"
import type { RevenuePeriod } from "@/types/admin.type"
import { useAdminRevenue } from "@/features/admin-revenue/adminRevenue.resource"

const PERIOD_LABEL: Record<RevenuePeriod, string> = {
  DAY: "Hôm nay",
  MONTH: "Tháng này",
  YEAR: "Năm nay",
}

export default function DashboardPage() {
  const dayQuery = useAdminRevenue({ period: "DAY" })
  const monthQuery = useAdminRevenue({ period: "MONTH" })
  const yearQuery = useAdminRevenue({ period: "YEAR" })

  const [customPeriod, setCustomPeriod] = useState<RevenuePeriod>("MONTH")
  const [customDate, setCustomDate] = useState("")

  const customQuery = useAdminRevenue({
    period: customPeriod,
    ...(customDate ? { date: customDate } : {}),
  })

  const customResult = customQuery.data?.result

  return (
    <div className="space-y-4">
      <PageHeader
        title="Tổng quan"
        description="Doanh thu membership đã xác nhận thanh toán (PAID), theo giờ Việt Nam."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label={PERIOD_LABEL.DAY}
          value={formatMoney(dayQuery.data?.result.totalRevenue)}
          hint={dayQuery.data ? `${dayQuery.data.result.paidOrders} đơn đã thanh toán` : undefined}
          icon={CalendarDaysIcon}
          loading={dayQuery.isLoading}
          accent="primary"
        />
        <StatCard
          label={PERIOD_LABEL.MONTH}
          value={formatMoney(monthQuery.data?.result.totalRevenue)}
          hint={monthQuery.data ? `${monthQuery.data.result.paidOrders} đơn đã thanh toán` : undefined}
          icon={TrendingUpIcon}
          loading={monthQuery.isLoading}
          accent="info"
        />
        <StatCard
          label={PERIOD_LABEL.YEAR}
          value={formatMoney(yearQuery.data?.result.totalRevenue)}
          hint={yearQuery.data ? `${yearQuery.data.result.paidOrders} đơn đã thanh toán` : undefined}
          icon={ReceiptTextIcon}
          loading={yearQuery.isLoading}
          accent="success"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <CalendarRangeIcon className="size-4 text-muted-foreground" />
            Xem doanh thu theo kỳ khác
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Kỳ</label>
              <Select value={customPeriod} onValueChange={(v) => setCustomPeriod(v as RevenuePeriod)}>
                <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="DAY">Ngày</SelectItem>
                  <SelectItem value="MONTH">Tháng</SelectItem>
                  <SelectItem value="YEAR">Năm</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Ngày tham chiếu</label>
              <Input
                type="date"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="w-44"
              />
            </div>
          </div>

          {customQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">Đang tải...</p>
          ) : customQuery.isError ? (
            <p className="text-sm text-destructive">Không tải được dữ liệu doanh thu.</p>
          ) : customResult ? (
            <div className="grid gap-3 rounded-lg border border-border bg-muted/30 p-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground">Tổng doanh thu</p>
                <p className="text-xl font-semibold text-foreground">
                  {formatMoney(customResult.totalRevenue)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Số đơn đã thanh toán</p>
                <p className="text-xl font-semibold text-foreground">{customResult.paidOrders}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Khoảng thời gian</p>
                <p className="text-sm text-foreground">
                  {customResult.fromDate} → {customResult.toDate} ({customResult.timezone})
                </p>
              </div>
              <div className="col-span-full text-xs text-muted-foreground">
                Dữ liệu tính đến {formatDateTimeVietnam(customResult.generatedAt)}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
