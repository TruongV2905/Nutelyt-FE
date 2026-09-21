import { createQueryHook } from "@/hooks/userAPI"
import type { RevenueResponse } from "@/types/admin.type"

export const adminRevenueKeys = {
  all: ["admin-revenue"] as const,
}

export const useAdminRevenue = createQueryHook<RevenueResponse>(
  adminRevenueKeys.all,
  "/api/admin/revenue",
)
