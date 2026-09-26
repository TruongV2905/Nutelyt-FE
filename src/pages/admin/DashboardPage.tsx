import { useState } from "react"
import { CalendarDaysIcon, CalendarRangeIcon, ReceiptTextIcon, TrendingUpIcon } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"
import mascotIcon from "@/assests/linh-vat-robot-nutelyt.jpg"
import { StatCard } from "@/components/common/StatCard"
import { RevenueTrendChart } from "@/components/common/RevenueTrendChart"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "cn"
import { formatMoney } from "@/utils/formatMoney"
import { formatDateTimeVietnam } from "@/utils/timeFeature"
import type { RevenuePeriod } from "@/types/admin.type"
import { useAdminRevenue, useAdminRevenueSeries } from "@/features/admin-revenue/adminRevenue.resource"

const PERIOD_LABEL: Record<RevenuePeriod, string> = {
  DAY: "Hôm nay",
  MONTH: "Tháng này",
  YEAR: "Năm nay",
}

const TREND_GRANULARITY_OPTIONS: { value: RevenuePeriod; label: string }[] = [
  { value: "DAY", label: "Theo ngày" },
  { value: "MONTH", label: "Theo tháng" },
  { value: "YEAR", label: "Theo năm" },
]

// Số lượng điểm hợp lý cho từng độ chi tiết — biểu đồ theo ngày xem 7/14/30 ngày,
// nhưng theo tháng thì xem 6/12/24 tháng, theo năm thì xem 3/5/10 năm mới có ý nghĩa.
const TREND_COUNT_OPTIONS: Record<RevenuePeriod, number[]> = {
  DAY: [7, 14, 30],
  MONTH: [6, 12, 24],
  YEAR: [3, 5, 10],
}

const TREND_UNIT_LABEL: Record<RevenuePeriod, string> = {
  DAY: "ngày",
  MONTH: "tháng",
  YEAR: "năm",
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

  const [trendGranularity, setTrendGranularity] = useState<RevenuePeriod>("DAY")
  const [trendCount, setTrendCount] = useState(TREND_COUNT_OPTIONS.DAY[0])

  // Mỗi độ chi tiết (ngày/tháng/năm) có bộ số lượng điểm hợp lý riêng — khi đổi độ chi
  // tiết, reset về lựa chọn mặc định của bộ đó ngay trong lúc render để tránh giữ lại
  // một `trendCount` không thuộc danh sách hợp lệ của granularity mới.
  const [prevTrendGranularity, setPrevTrendGranularity] = useState(trendGranularity)
  if (trendGranularity !== prevTrendGranularity) {
    setPrevTrendGranularity(trendGranularity)
    setTrendCount(TREND_COUNT_OPTIONS[trendGranularity][0])
  }

  const trendSeries = useAdminRevenueSeries(trendGranularity, trendCount)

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

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-lg border border-secondary/20 bg-card p-1">
            {TREND_GRANULARITY_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setTrendGranularity(option.value)}
                className={cn(
                  "rounded-md",
                  trendGranularity === option.value && "bg-primary text-primary-foreground hover:bg-primary/90",
                )}
              >
                {option.label}
              </Button>
            ))}
          </div>
          <Select value={String(trendCount)} onValueChange={(v) => setTrendCount(Number(v))}>
            <SelectTrigger className="w-44 bg-card border-secondary/20 hover:border-secondary/40 transition-colors">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TREND_COUNT_OPTIONS[trendGranularity].map((count) => (
                <SelectItem key={count} value={String(count)}>
                  {count} {TREND_UNIT_LABEL[trendGranularity]} gần nhất
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <RevenueTrendChart
          title={`Xu hướng doanh thu ${trendCount} ${TREND_UNIT_LABEL[trendGranularity]} gần nhất`}
          data={trendSeries.data}
          granularity={trendGranularity}
          loading={trendSeries.isLoading}
        />
      </div>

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
              <div className="flex items-center gap-1.5 rounded-lg border border-secondary/20 bg-secondary/5 px-4 py-3 text-xs text-muted-foreground">
                <img src={mascotIcon} alt="" className="size-4 shrink-0 rounded-full object-cover" />
                Dữ liệu cập nhật: {formatDateTimeVietnam(customResult.generatedAt)}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
