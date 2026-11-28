import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowUpDownIcon, ExternalLinkIcon, ReceiptTextIcon, SearchIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { DataTablePagination } from "@/components/common/DataTablePagination"
import { EmptyState, ErrorState } from "@/components/common/DataState"
import { DonutChart, type DonutSegment } from "@/components/common/DonutChart"
import { RevenueTrendChart } from "@/components/common/RevenueTrendChart"
import {
  useAdminRevenueOrders,
  useAdminRevenueOrdersBreakdown,
  type RevenueSeriesPoint,
} from "@/features/admin-revenue/adminRevenue.resource"
import { useDebounce } from "@/hooks/useDebounce"
import { getApiErrorMessage } from "@/hooks/userAPI"
import { ROUTE } from "@/models/routePath"
import type {
  MembershipPlanCode,
  RevenueOrderSortBy,
  RevenuePeriod,
} from "@/types/admin.type"
import { formatMoney } from "@/utils/formatMoney"
import { formatDateTimeVietnam } from "@/utils/timeFeature"

const PAGE_SIZE = 10

const PLAN_LABEL: Record<MembershipPlanCode, string> = {
  BASIC: "Basic",
  PREMIUM_MONTHLY: "Premium Tháng",
  PREMIUM_YEARLY: "Premium Năm",
}

const PLAN_COLOR: Record<MembershipPlanCode, string> = {
  BASIC: "#64748b",
  PREMIUM_MONTHLY: "#27AE60",
  PREMIUM_YEARLY: "#006492",
}

const PLAN_BADGE_VARIANT: Record<MembershipPlanCode, "outline" | "info" | "success"> = {
  BASIC: "outline",
  PREMIUM_MONTHLY: "success",
  PREMIUM_YEARLY: "info",
}

const SUBSCRIPTION_STATUS_LABEL = {
  ACTIVE: "Đang hiệu lực",
  EXPIRED: "Hết hạn",
  CANCELLED: "Đã hủy",
} as const

const SUBSCRIPTION_STATUS_VARIANT = {
  ACTIVE: "success",
  EXPIRED: "secondary",
  CANCELLED: "destructive",
} as const

const vnDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Ho_Chi_Minh",
})

export function RevenueOrdersSection() {
  const [page, setPage] = useState(0)
  const [period, setPeriod] = useState<"ALL" | RevenuePeriod>("ALL")
  const [date, setDate] = useState("")
  const [planCode, setPlanCode] = useState<"ALL" | "PREMIUM_MONTHLY" | "PREMIUM_YEARLY">("ALL")
  const [sortBy, setSortBy] = useState<RevenueOrderSortBy>("paidAt")
  const [direction, setDirection] = useState<"ASC" | "DESC">("DESC")
  const [searchInput, setSearchInput] = useState("")
  const debouncedSearch = useDebounce(searchInput.trim(), 400)

  // Reset về trang 0 khi đổi bộ lọc
  const filterKey = `${period}|${date}|${planCode}|${sortBy}|${direction}|${debouncedSearch}`
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey)
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey)
    if (page !== 0) setPage(0)
  }

  // Theo doc: gửi `date` mà không có `period` sẽ trả 400, nên xóa `date` khi đổi sang ALL
  function handlePeriodChange(nextPeriod: "ALL" | RevenuePeriod) {
    setPeriod(nextPeriod)
    if (nextPeriod === "ALL") {
      setDate("")
    }
  }

  const queryParams = {
    page,
    size: PAGE_SIZE,
    sortBy,
    direction,
    ...(period !== "ALL" ? { period } : {}),
    ...(period !== "ALL" && date ? { date } : {}),
    ...(planCode !== "ALL" ? { planCode } : {}),
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  }

  const ordersQuery = useAdminRevenueOrders(queryParams)

  const breakdownQuery = useAdminRevenueOrdersBreakdown({
    ...(period !== "ALL" ? { period } : {}),
    ...(period !== "ALL" && date ? { date } : {}),
    ...(planCode !== "ALL" ? { planCode } : {}),
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  })

  const orders = ordersQuery.data?.result?.data ?? []
  const metadata = ordersQuery.data?.result?.metadata

  // Donut Chart tỷ trọng gói Premium (gom theo planCode)
  const planSegments: DonutSegment[] = useMemo(() => {
    const summaryOrders = breakdownQuery.data?.orders ?? []
    if (summaryOrders.length === 0) return []

    const grouped = new Map<MembershipPlanCode, { amount: number; count: number }>()
    for (const order of summaryOrders) {
      const prev = grouped.get(order.planCode) ?? { amount: 0, count: 0 }
      grouped.set(order.planCode, {
        amount: prev.amount + order.amount,
        count: prev.count + 1,
      })
    }

    return Array.from(grouped.entries()).map(([code, stats]) => ({
      key: code,
      label: PLAN_LABEL[code] ?? code,
      value: stats.amount,
      color: PLAN_COLOR[code] ?? "#64748b",
      detail: `${stats.count} đơn đã thanh toán`,
    }))
  }, [breakdownQuery.data?.orders])

  // Bar Chart doanh thu theo ngày từ paidAt quy đổi sang Asia/Ho_Chi_Minh
  const dailyPaidSeries: RevenueSeriesPoint[] = useMemo(() => {
    const summaryOrders = breakdownQuery.data?.orders ?? []
    if (summaryOrders.length === 0) return []

    const byDate = new Map<string, { totalRevenue: number; paidOrders: number }>()
    for (const order of summaryOrders) {
      if (!order.paidAt) continue
      const parsed = new Date(order.paidAt)
      if (Number.isNaN(parsed.getTime())) continue
      const vnDate = vnDateFormatter.format(parsed)
      const prev = byDate.get(vnDate) ?? { totalRevenue: 0, paidOrders: 0 }
      byDate.set(vnDate, {
        totalRevenue: prev.totalRevenue + order.amount,
        paidOrders: prev.paidOrders + 1,
      })
    }

    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([d, stats]) => ({
        date: d,
        totalRevenue: stats.totalRevenue,
        paidOrders: stats.paidOrders,
      }))
  }, [breakdownQuery.data?.orders])

  const totalBreakdownAmount = useMemo(
    () => (breakdownQuery.data?.orders ?? []).reduce((sum, o) => sum + o.amount, 0),
    [breakdownQuery.data?.orders],
  )

  return (
    <div className="space-y-4">
      {/* Bộ lọc dùng chung cho Donut cơ cấu gói, chart ngày PAID & bảng đơn hàng */}
      <Card className="border-secondary/30 shadow-sm">
        <CardHeader className="border-b border-secondary/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base font-bold">
                <ReceiptTextIcon className="size-5 text-primary" />
                Chi tiết đơn hàng &amp; Cơ cấu gói Premium (PAID)
              </CardTitle>
              <CardDescription>
                Lọc theo kỳ, ngày tham chiếu (Asia/Ho_Chi_Minh), gói membership hoặc tìm kiếm đơn/khách hàng.
              </CardDescription>
            </div>
            {breakdownQuery.data?.isTruncated && (
              <Badge variant="warning">Hiển thị biểu đồ trên 500 đơn gần nhất</Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-4">
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                maxLength={100}
                placeholder="Tìm mã đơn, email, tên, mã user, SĐT..."
                className="pl-8"
              />
            </div>

            <Select
              value={planCode}
              onValueChange={(v) => setPlanCode(v as typeof planCode)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Gói Premium" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả gói</SelectItem>
                <SelectItem value="PREMIUM_MONTHLY">Premium Tháng</SelectItem>
                <SelectItem value="PREMIUM_YEARLY">Premium Năm</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={period}
              onValueChange={(v) => handlePeriodChange(v as typeof period)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Kỳ lọc" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả thời gian</SelectItem>
                <SelectItem value="DAY">Theo ngày</SelectItem>
                <SelectItem value="MONTH">Theo tháng</SelectItem>
                <SelectItem value="YEAR">Theo năm</SelectItem>
              </SelectContent>
            </Select>

            <Input
              type="date"
              value={date}
              disabled={period === "ALL"}
              onChange={(e) => setDate(e.target.value)}
              title={
                period === "ALL"
                  ? "Chọn kỳ (Ngày / Tháng / Năm) trước khi chọn ngày tham chiếu"
                  : "Ngày tham chiếu theo giờ Việt Nam"
              }
            />

            <div className="flex gap-1.5">
              <Select
                value={sortBy}
                onValueChange={(v) => setSortBy(v as RevenueOrderSortBy)}
              >
                <SelectTrigger className="w-full flex-1">
                  <SelectValue placeholder="Sắp xếp" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="paidAt">Ngày thanh toán</SelectItem>
                  <SelectItem value="createdAt">Ngày tạo</SelectItem>
                  <SelectItem value="amount">Số tiền</SelectItem>
                  <SelectItem value="orderCode">Mã đơn</SelectItem>
                  <SelectItem value="planCode">Gói</SelectItem>
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setDirection((prev) => (prev === "DESC" ? "ASC" : "DESC"))}
                title={direction === "DESC" ? "Đang sắp xếp giảm dần" : "Đang sắp xếp tăng dần"}
                aria-label="Đổi chiều sắp xếp"
              >
                <ArrowUpDownIcon className="size-4" />
              </Button>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <DonutChart
              title="Cơ cấu doanh thu theo gói Premium"
              description={
                breakdownQuery.data
                  ? `Tổng ${breakdownQuery.data.totalElements.toLocaleString("vi-VN")} đơn phù hợp bộ lọc`
                  : undefined
              }
              segments={planSegments}
              centerLabel="Tổng doanh thu"
              centerValue={formatMoney(totalBreakdownAmount)}
              valueFormatter={(v) => formatMoney(v)}
              loading={breakdownQuery.isLoading}
              emptyText="Chưa có đơn hàng đã thanh toán phù hợp"
            />

            <RevenueTrendChart
              title="Doanh thu theo ngày thanh toán (từ đơn PAID)"
              data={dailyPaidSeries}
              granularity="DAY"
              loading={breakdownQuery.isLoading}
            />
          </div>
        </CardContent>
      </Card>

      {/* Bảng đơn hàng */}
      <Card className="gap-0 py-0 border-secondary/30 shadow-sm">
        {ordersQuery.isLoading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        ) : ordersQuery.isError ? (
          <div className="p-4">
            <ErrorState
              title="Không tải được danh sách đơn hàng"
              description={getApiErrorMessage(ordersQuery.error, "Vui lòng kiểm tra lại bộ lọc và thử lại.")}
            />
          </div>
        ) : orders.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="Chưa có đơn hàng nào phù hợp"
              description="Thử thay đổi bộ lọc kỳ, gói Premium hoặc từ khóa tìm kiếm."
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã đơn</TableHead>
                <TableHead>Khách hàng</TableHead>
                <TableHead>Gói</TableHead>
                <TableHead>Số tiền</TableHead>
                <TableHead>Thanh toán lúc</TableHead>
                <TableHead>Cổng / Mã GD</TableHead>
                <TableHead>Trạng thái gói</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.orderId}>
                  <TableCell className="font-mono text-xs font-semibold text-foreground">
                    {order.orderCode}
                  </TableCell>
                  <TableCell>
                    {order.buyer ? (
                      <Link
                        to={`${ROUTE.ADMIN_USERS}/${order.buyer.id}`}
                        className="group inline-flex items-center gap-1.5 hover:text-primary"
                        title="Xem chi tiết & biểu đồ sử dụng của user này"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium group-hover:underline">
                            {order.buyer.fullName || order.buyer.email}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {order.buyer.email}
                            {order.buyer.code ? ` · ${order.buyer.code}` : ""}
                          </p>
                        </div>
                        <ExternalLinkIcon className="size-3.5 shrink-0 opacity-50 group-hover:opacity-100" />
                      </Link>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={PLAN_BADGE_VARIANT[order.planCode] ?? "outline"}>
                      {PLAN_LABEL[order.planCode] ?? order.planCode}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-semibold text-primary">
                    {formatMoney(order.amount)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDateTimeVietnam(order.paidAt)}
                  </TableCell>
                  <TableCell className="text-xs">
                    {order.payment ? (
                      <div>
                        <p className="font-medium text-foreground">
                          {order.payment.gateway || "SePay"}
                        </p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {order.payment.referenceCode || order.payment.paymentCode || `#${order.payment.sepayTransactionId}`}
                        </p>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {order.subscription ? (
                      <Badge
                        variant={SUBSCRIPTION_STATUS_VARIANT[order.subscription.status] ?? "outline"}
                      >
                        {SUBSCRIPTION_STATUS_LABEL[order.subscription.status] ?? order.subscription.status}
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {metadata && (
          <DataTablePagination
            metadata={metadata}
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        )}
      </Card>
    </div>
  )
}
