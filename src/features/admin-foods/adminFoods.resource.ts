import { createMutationHook, createQueryHook } from "@/hooks/userAPI"
import type { PageResponse } from "@/types/common.starter"
import type {
  AdminFoodDetail,
  AdminFoodRequest,
  AdminFoodSummary,
  AdminStatusRequest,
  FoodNutrientItem,
} from "@/types/food.type"
import type { FoodNutrientsRequest } from "@/types/nutrition.type"

export const adminFoodKeys = {
  all: ["admin-foods"] as const,
  lists: () => [...adminFoodKeys.all, "list"] as const,
  details: () => [...adminFoodKeys.all, "detail"] as const,
  detail: (id: string) => [...adminFoodKeys.details(), id] as const,
}

export const useAdminFoods = createQueryHook<PageResponse<AdminFoodSummary>>(
  adminFoodKeys.lists(),
  "/api/admin/foods",
)

export const useAdminFoodDetail = createQueryHook<AdminFoodDetail>(
  adminFoodKeys.details(),
  "/api/admin/foods/:id",
)

export const useCreateAdminFood = createMutationHook<AdminFoodDetail, AdminFoodRequest>({
  url: "/api/admin/foods",
  method: "POST",
  queryKeyToInvalidate: adminFoodKeys.lists(),
})

export const useUpdateAdminFood = createMutationHook<AdminFoodDetail, AdminFoodRequest>({
  url: "/api/admin/foods/:id",
  method: "PUT",
  queryKeyToInvalidate: [adminFoodKeys.lists(), adminFoodKeys.details()],
})

export const useUpdateAdminFoodStatus = createMutationHook<AdminFoodDetail, AdminStatusRequest>({
  url: "/api/admin/foods/:id/status",
  method: "PATCH",
  queryKeyToInvalidate: [adminFoodKeys.lists(), adminFoodKeys.details()],
})

export const useDeactivateAdminFood = createMutationHook<null, undefined>({
  url: "/api/admin/foods/:id",
  method: "DELETE",
  queryKeyToInvalidate: adminFoodKeys.lists(),
})

export const useReplaceFoodNutrients = createMutationHook<FoodNutrientItem[], FoodNutrientsRequest>({
  url: "/api/admin/foods/:foodId/nutrients",
  method: "PUT",
  queryKeyToInvalidate: adminFoodKeys.details(),
})
