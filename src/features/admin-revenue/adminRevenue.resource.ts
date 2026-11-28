import { useMemo } from "react"
import { useQueries, useQuery } from "@tanstack/react-query"
import moment from "moment"
import "moment-timezone"
import { createQueryHook, type ApiError } from "@/hooks/userAPI"
import api from "@/configs/api"
import type { APIResponse, PageResponse } from "@/types/common.starter"
import type {
  AdminRevenueOrderResponse,
  AdminRevenueOrdersParams,
  RevenuePeriod,
  RevenueResponse,
} from "@/types/admin.type"

const VIETNAM_TIMEZONE = "Asia/Ho_Chi_Minh"
const MAX_BREAKDOWN_PAGES = 5
const BREAKDOWN_PAGE_SIZE = 100

export const adminRevenueKeys = {
  all: ["admin-revenue"] as const,
  orders: () => [...adminRevenueKeys.all, "orders"] as const,
}

export const useAdminRevenue = createQueryHook<RevenueResponse>(
  adminRevenueKeys.all,
  "/api/admin/revenue",
)

export const useAdminRevenueOrders = createQueryHook<PageResponse<AdminRevenueOrderResponse>>(
  adminRevenueKeys.orders(),
  "/api/admin/revenue/orders",
)

export function useAdminRevenueOrdersBreakdown(
  filters: Pick<AdminRevenueOrdersParams, "period" | "date" | "planCode" | "search">,
) {
  const cleanParams: Record<string, string | number> = {
    size: BREAKDOWN_PAGE_SIZE,
    sortBy: "paidAt",
    direction: "ASC",
  }
  if (filters.period) {
    cleanParams.period = filters.period
    if (filters.date) cleanParams.date = filters.date
  }
  if (filters.planCode) cleanParams.planCode = filters.planCode
  if (filters.search) cleanParams.search = filters.search

  return useQuery<
    { orders: AdminRevenueOrderResponse[]; totalElements: number; isTruncated: boolean },
    ApiError
  >({
    queryKey: [...adminRevenueKeys.orders(), "breakdown", cleanParams],
    queryFn: async () => {
      const firstRes = await api.get<APIResponse<PageResponse<AdminRevenueOrderResponse>>>(
        "/api/admin/revenue/orders",
        { params: { ...cleanParams, page: 0 } },
      )
      const firstPage = firstRes.data.result
      const orders = [...(firstPage?.data ?? [])]
      const totalPagesCount = firstPage?.metadata?.totalPages ?? 0
      const totalPages = Math.min(totalPagesCount, MAX_BREAKDOWN_PAGES)

      if (totalPages > 1) {
        const restResponses = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, idx) =>
            api.get<APIResponse<PageResponse<AdminRevenueOrderResponse>>>(
              "/api/admin/revenue/orders",
              { params: { ...cleanParams, page: idx + 1 } },
            ),
          ),
        )
        for (const res of restResponses) {
          orders.push(...(res.data.result?.data ?? []))
        }
      }

      return {
        orders,
        totalElements: firstPage?.metadata?.totalElements ?? orders.length,
        isTruncated: totalPagesCount > MAX_BREAKDOWN_PAGES,
      }
    },
    staleTime: 60 * 1000,
    retry: 0,
  })
}

export interface RevenueSeriesPoint {
  date: string
  totalRevenue: number
  paidOrders: number
}

const GRANULARITY_UNIT: Record<RevenuePeriod, moment.unitOfTime.DurationConstructor> = {
  DAY: "days",
  MONTH: "months",
  YEAR: "years",
}

// Backend chỉ trả tổng doanh thu của MỘT kỳ (DAY/MONTH/YEAR) tại một thời điểm tham chiếu,
// không có endpoint trả sẵn chuỗi dữ liệu theo thời gian. Để có biểu đồ xu hướng, ta gọi lại
// endpoint hiện có nhiều lần, mỗi lần với một ngày tham chiếu lùi dần theo đơn vị `granularity`
// (BE tự quy về trọn kỳ chứa ngày đó, ví dụ period=MONTH sẽ trả trọn tháng chứa `date`).
// `granularity`/`count` do người dùng chọn (không hardcode); useQueries cho phép số lượng
// query thay đổi động mà không vi phạm Rules of Hooks như khi gọi useAdminRevenue trong vòng lặp.
export function useAdminRevenueSeries(granularity: RevenuePeriod, count: number) {
  const unit = GRANULARITY_UNIT[granularity]

  const dates = useMemo(() => {
    const today = moment().tz(VIETNAM_TIMEZONE)
    return Array.from({ length: count }, (_, idx) =>
      today.clone().subtract(count - 1 - idx, unit).format("YYYY-MM-DD"),
    )
  }, [count, unit])

  const results = useQueries({
    queries: dates.map((date) => ({
      queryKey: [...adminRevenueKeys.all, { period: granularity, date }],
      queryFn: async () => {
        const { data } = await api.get<APIResponse<RevenueResponse>>("/api/admin/revenue", {
          params: { period: granularity, date },
        })
        return data.result
      },
      staleTime: 5 * 60 * 1000,
    })),
  })

  const data: RevenueSeriesPoint[] = dates.map((date, idx) => ({
    date,
    totalRevenue: results[idx].data?.totalRevenue ?? 0,
    paidOrders: results[idx].data?.paidOrders ?? 0,
  }))

  return {
    data,
    isLoading: results.some((r) => r.isLoading),
    isError: results.some((r) => r.isError),
  }
}
