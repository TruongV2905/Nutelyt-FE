import { createMutationHook, createQueryHook } from "@/hooks/userAPI"
import type { PageResponse } from "@/types/common.starter"
import type {
  NutrientRuleImportResult,
  NutrientRuleRequest,
  NutrientRuleResponse,
} from "@/types/nutrition.type"

export const adminNutrientRuleKeys = {
  all: ["admin-nutrient-rules"] as const,
  lists: () => [...adminNutrientRuleKeys.all, "list"] as const,
  details: () => [...adminNutrientRuleKeys.all, "detail"] as const,
  detail: (id: string) => [...adminNutrientRuleKeys.details(), id] as const,
}

export const useAdminNutrientRules = createQueryHook<PageResponse<NutrientRuleResponse>>(
  adminNutrientRuleKeys.lists(),
  "/api/admin/nutrient-rules",
)

export const useAdminNutrientRuleDetail = createQueryHook<NutrientRuleResponse>(
  adminNutrientRuleKeys.details(),
  "/api/admin/nutrient-rules/:id",
)

export const useCreateAdminNutrientRule = createMutationHook<NutrientRuleResponse, NutrientRuleRequest>({
  url: "/api/admin/nutrient-rules",
  method: "POST",
  queryKeyToInvalidate: adminNutrientRuleKeys.lists(),
})

export const useUpdateAdminNutrientRule = createMutationHook<NutrientRuleResponse, NutrientRuleRequest>({
  url: "/api/admin/nutrient-rules/:id",
  method: "PUT",
  queryKeyToInvalidate: [adminNutrientRuleKeys.lists(), adminNutrientRuleKeys.details()],
})

export const useDeleteAdminNutrientRule = createMutationHook<null, undefined>({
  url: "/api/admin/nutrient-rules/:id",
  method: "DELETE",
  queryKeyToInvalidate: adminNutrientRuleKeys.lists(),
})

export const useImportAdminNutrientRules = createMutationHook<NutrientRuleImportResult, FormData>({
  url: "/api/admin/nutrient-rules/import",
  method: "POST",
  queryKeyToInvalidate: adminNutrientRuleKeys.lists(),
})
