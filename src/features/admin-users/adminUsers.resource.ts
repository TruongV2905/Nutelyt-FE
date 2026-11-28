import { useQueries, useQuery } from "@tanstack/react-query"
import { createMutationHook, createQueryHook, type ApiError } from "@/hooks/userAPI"
import api from "@/configs/api"
import type { APIResponse, PageResponse } from "@/types/common.starter"
import type { AdminUser } from "@/types/user.type"
import type { AdminUserDetailResponse, AdminUserStatusRequest } from "@/types/admin.type"

export const adminUserKeys = {
  all: ["admin-users"] as const,
  lists: () => [...adminUserKeys.all, "list"] as const,
  details: () => [...adminUserKeys.all, "detail"] as const,
  detail: (id: string, days: number) => [...adminUserKeys.details(), id, days] as const,
}

export const useAdminUsers = createQueryHook<PageResponse<AdminUser>>(
  adminUserKeys.lists(),
  "/api/admin/users",
)

export function useAdminUserDetail(userId?: string, days = 30) {
  const safeDays = Math.min(90, Math.max(1, Math.round(days)))
  return useQuery<APIResponse<AdminUserDetailResponse>, ApiError>({
    queryKey: adminUserKeys.detail(userId ?? "", safeDays),
    queryFn: async () => {
      const { data } = await api.get<APIResponse<AdminUserDetailResponse>>(
        `/api/admin/users/${encodeURIComponent(userId!)}`,
        { params: { days: safeDays } },
      )
      return data
    },
    enabled: Boolean(userId),
    retry: 0,
  })
}

export function useAdminUserKpiCounts() {
  const queries = useQueries({
    queries: [
      { key: "total", params: { page: 0, size: 1 } },
      { key: "active", params: { page: 0, size: 1, role: "CLIENT", status: "ACTIVE" } },
      { key: "inactive", params: { page: 0, size: 1, role: "CLIENT", status: "INACTIVE" } },
      { key: "banned", params: { page: 0, size: 1, role: "CLIENT", status: "BANNED" } },
    ].map(({ key, params }) => ({
      queryKey: [...adminUserKeys.lists(), "kpi", key, params],
      queryFn: async () => {
        const { data } = await api.get<APIResponse<PageResponse<AdminUser>>>("/api/admin/users", {
          params,
        })
        return data.result?.metadata?.totalElements ?? 0
      },
      staleTime: 60 * 1000,
      retry: 0,
    })),
  })

  return {
    totalUsers: queries[0].data,
    activeClients: queries[1].data,
    inactiveClients: queries[2].data,
    bannedClients: queries[3].data,
    isLoading: queries.some((q) => q.isLoading),
    isError: queries.every((q) => q.isError),
  }
}

export const useUpdateAdminUserStatus = createMutationHook<AdminUser, AdminUserStatusRequest>({
  url: "/api/admin/users/:id/status",
  method: "PATCH",
  queryKeyToInvalidate: [adminUserKeys.lists(), adminUserKeys.details()],
})
