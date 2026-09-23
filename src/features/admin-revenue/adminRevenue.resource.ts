import { useMemo } from "react"
import { useQueries } from "@tanstack/react-query"
import moment from "moment"
import "moment-timezone"
import { createQueryHook } from "@/hooks/userAPI"
import api from "@/configs/api"
import type { APIResponse } from "@/types/common.starter"
import type { RevenuePeriod, RevenueResponse } from "@/types/admin.type"

const VIETNAM_TIMEZONE = "Asia/Ho_Chi_Minh"

export const adminRevenueKeys = {
  all: ["admin-revenue"] as const,
}

export const useAdminRevenue = createQueryHook<RevenueResponse>(
  adminRevenueKeys.all,
  "/api/admin/revenue",
)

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
