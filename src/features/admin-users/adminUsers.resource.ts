import { createMutationHook, createQueryHook } from "@/hooks/userAPI"
import type { PageResponse } from "@/types/common.starter"
import type { AdminUser } from "@/types/user.type"
import type { AdminUserStatusRequest } from "@/types/admin.type"

export const adminUserKeys = {
  all: ["admin-users"] as const,
  lists: () => [...adminUserKeys.all, "list"] as const,
}

export const useAdminUsers = createQueryHook<PageResponse<AdminUser>>(
  adminUserKeys.lists(),
  "/api/admin/users",
)

export const useUpdateAdminUserStatus = createMutationHook<AdminUser, AdminUserStatusRequest>({
  url: "/api/admin/users/:id/status",
  method: "PATCH",
  queryKeyToInvalidate: adminUserKeys.lists(),
})
