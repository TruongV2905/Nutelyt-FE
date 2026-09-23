import { createQueryHook } from "@/hooks/userAPI"
import type { CatalogItem } from "@/types/catalog.type"

// Danh sách allergy/diet đang active, dùng để chọn allergyIds/incompatibleDietCodes khi tạo/sửa Food.
// Đây là API Public sẵn có (/api/allergies/active, /api/diets/active), không thuộc phạm vi 17 endpoint
// Food/Recipe/Nutrition nhưng cần thiết để dựng form Food đầy đủ.
export const useActiveAllergies = createQueryHook<CatalogItem[]>(
  ["allergies", "active"],
  "/api/allergies/active",
)

export const useActiveDiets = createQueryHook<CatalogItem[]>(
  ["diets", "active"],
  "/api/diets/active",
)
