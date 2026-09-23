import { createMutationHook, createQueryHook } from "@/hooks/userAPI"
import type { PageResponse } from "@/types/common.starter"
import type { AdminRecipeDetail, AdminRecipeRequest, AdminRecipeSummary } from "@/types/recipe.type"
import type { AdminStatusRequest } from "@/types/food.type"

export const adminRecipeKeys = {
  all: ["admin-recipes"] as const,
  lists: () => [...adminRecipeKeys.all, "list"] as const,
  details: () => [...adminRecipeKeys.all, "detail"] as const,
  detail: (id: string) => [...adminRecipeKeys.details(), id] as const,
}

export const useAdminRecipes = createQueryHook<PageResponse<AdminRecipeSummary>>(
  adminRecipeKeys.lists(),
  "/api/admin/recipes",
)

export const useAdminRecipeDetail = createQueryHook<AdminRecipeDetail>(
  adminRecipeKeys.details(),
  "/api/admin/recipes/:id",
)

export const useCreateAdminRecipe = createMutationHook<AdminRecipeDetail, AdminRecipeRequest>({
  url: "/api/admin/recipes",
  method: "POST",
  queryKeyToInvalidate: adminRecipeKeys.lists(),
})

export const useUpdateAdminRecipe = createMutationHook<AdminRecipeDetail, AdminRecipeRequest>({
  url: "/api/admin/recipes/:id",
  method: "PUT",
  queryKeyToInvalidate: [adminRecipeKeys.lists(), adminRecipeKeys.details()],
})

export const useUpdateAdminRecipeStatus = createMutationHook<AdminRecipeDetail, AdminStatusRequest>({
  url: "/api/admin/recipes/:id/status",
  method: "PATCH",
  queryKeyToInvalidate: [adminRecipeKeys.lists(), adminRecipeKeys.details()],
})

export const useDeactivateAdminRecipe = createMutationHook<null, undefined>({
  url: "/api/admin/recipes/:id",
  method: "DELETE",
  queryKeyToInvalidate: adminRecipeKeys.lists(),
})
