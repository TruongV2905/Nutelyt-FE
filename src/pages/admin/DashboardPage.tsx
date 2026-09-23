import { useState } from "react"
import { CalendarDaysIcon, CalendarRangeIcon, ReceiptTextIcon, TrendingUpIcon } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"
import { StatCard } from "@/components/common/StatCard"
import { ColumnChart } from "@/components/common/ColumnChart"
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

  const chartData = [
    { label: "Hôm nay", value: dayQuery.data?.result.totalRevenue || 0 },
    { label: "Tháng này", value: monthQuery.data?.result.totalRevenue || 0 },
    { label: "Năm nay", value: yearQuery.data?.result.totalRevenue || 0 },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tổng quan"
        description="Doanh thu membership đã xác nhận thanh toán (PAID), theo giờ Việt Nam."
      />

      <div className="grid gap-4 sm:grid-cols-3">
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

      <ColumnChart
        title="So sánh doanh thu theo kỳ"
        data={chartData}
      />

      <Card className="border-secondary/30 shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="border-b border-secondary/20">
          <CardTitle className="flex items-center gap-2 text-base font-bold">
            <CalendarRangeIcon className="size-5 text-primary" />
            Xem doanh thu theo kỳ khác
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5 pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2 flex-1">
              <label className="text-xs font-semibold text-foreground">Kỳ</label>
              <Select value={customPeriod} onValueChange={(v) => setCustomPeriod(v as RevenuePeriod)}>
                <SelectTrigger className="bg-card border-secondary/20 hover:border-secondary/40 transition-colors"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="DAY">Ngày</SelectItem>
                  <SelectItem value="MONTH">Tháng</SelectItem>
                  <SelectItem value="YEAR">Năm</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 flex-1">
              <label className="text-xs font-semibold text-foreground">Ngày tham chiếu</label>
              <Input
                type="date"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="bg-card border-secondary/20 hover:border-secondary/40 transition-colors"
              />
            </div>
          </div>

          {customQuery.isLoading ? (
            <div className="flex items-center justify-center p-8">
              <p className="text-sm text-muted-foreground">Đang tải dữ liệu...</p>
            </div>
          ) : customQuery.isError ? (
            <div className="flex items-center justify-center p-8">
              <p className="text-sm text-destructive">Không tải được dữ liệu doanh thu.</p>
            </div>
          ) : customResult ? (
            <div className="space-y-4">
              <div className="grid gap-4 rounded-xl border border-primary/10 bg-gradient-to-br from-primary/5 to-secondary/5 p-5 sm:grid-cols-3">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Tổng doanh thu</p>
                  <p className="text-3xl font-bold text-primary">
                    {formatMoney(customResult.totalRevenue)}
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Số đơn thanh toán</p>
                  <p className="text-3xl font-bold text-primary">{customResult.paidOrders}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Khoảng thời gian</p>
                  <p className="text-sm font-semibold text-foreground">
                    {customResult.fromDate} → {customResult.toDate}
                  </p>
                  <p className="text-xs text-muted-foreground">({customResult.timezone})</p>
                </div>
              </div>
              <div className="rounded-lg border border-secondary/20 bg-secondary/5 px-4 py-3 text-xs text-muted-foreground">
                📊 Dữ liệu cập nhật: {formatDateTimeVietnam(customResult.generatedAt)}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
