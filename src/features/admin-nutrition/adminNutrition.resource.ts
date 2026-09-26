import { createMutationHook, createQueryHook } from "@/hooks/userAPI"
import type {
  NutrientItem,
  NutrientRequest,
  NutritionImportResult,
  UnitItem,
  UnitRequest,
} from "@/types/nutrition.type"

export const adminNutritionKeys = {
  units: ["admin-nutrition", "units"] as const,
  nutrients: ["admin-nutrition", "nutrients"] as const,
}

// GET /api/admin/units trả về List<UnitResponse> thuần (không phân trang) -> generic là mảng
export const useAdminUnits = createQueryHook<UnitItem[]>(
  adminNutritionKeys.units,
  "/api/admin/units",
)

export const useCreateAdminUnit = createMutationHook<UnitItem, UnitRequest>({
  url: "/api/admin/units",
  method: "POST",
  queryKeyToInvalidate: adminNutritionKeys.units,
})

export const useImportAdminUnits = createMutationHook<NutritionImportResult, FormData>({
  url: "/api/admin/units/import",
  method: "POST",
  queryKeyToInvalidate: adminNutritionKeys.units,
})

// GET /api/admin/nutrients trả về List<NutrientResponse> thuần (không phân trang) -> generic là mảng
export const useAdminNutrients = createQueryHook<NutrientItem[]>(
  adminNutritionKeys.nutrients,
  "/api/admin/nutrients",
)

export const useCreateAdminNutrient = createMutationHook<NutrientItem, NutrientRequest>({
  url: "/api/admin/nutrients",
  method: "POST",
  queryKeyToInvalidate: adminNutritionKeys.nutrients,
})

export const useImportAdminNutrients = createMutationHook<NutritionImportResult, FormData>({
  url: "/api/admin/nutrients/import",
  method: "POST",
  queryKeyToInvalidate: adminNutritionKeys.nutrients,
})
