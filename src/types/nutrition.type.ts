import type { UnitItem } from "./food.type";

export type { UnitItem };

export interface NutrientItem {
  id: string;
  code: string;
  name: string;
  unit: string;
  description?: string;
}

// POST /api/admin/nutrients
export interface NutrientRequest {
  code: string; // regex ^[A-Z][A-Z0-9_]{0,49}$
  name: string;
  unit: string; // ký hiệu đơn vị chuẩn của nutrient, VD "g", "mg", "kcal"
  description?: string;
}

// POST /api/admin/units
export interface UnitRequest {
  code: string; // regex ^[A-Z][A-Z0-9_]{0,49}$
  name: string;
  symbol: string;
}

// POST /api/admin/units/import, POST /api/admin/nutrients/import
export interface NutritionImportResult {
  totalRows: number;
  importedCount: number;
}

// PUT /api/admin/foods/{foodId}/nutrients — body request
export interface FoodNutrientFactInput {
  nutrientId: string;
  amount: number;
  basisQuantity: number;
  basisUnitId: string;
}

export interface FoodNutrientsRequest {
  nutrients: FoodNutrientFactInput[]; // tối đa 100; mảng rỗng = xóa hết facts
}

export type RuleComparison = "ABOVE" | "BELOW";

// GET /api/admin/nutrient-rules -> result.data[], GET .../{id}, POST, PUT -> result
export interface NutrientRuleResponse {
  id: string;
  code: string;
  nutrientCode: string;
  unit: string;
  comparison: RuleComparison;
  referencePerMeal: number;
  conditionCodes: string[];
  goalCodes: string[];
  penalty: number;
  reference: string;
}

// Body cho POST /api/admin/nutrient-rules, PUT /api/admin/nutrient-rules/{id}
export interface NutrientRuleRequest {
  code: string;
  nutrientCode: string;
  unit: string;
  comparison?: RuleComparison; // mặc định ABOVE
  referencePerMeal: number;
  conditionCodes?: string[]; // mặc định []
  goalCodes?: string[]; // mặc định []
  penalty?: number; // mặc định 15
  reference: string;
}

// Query params cho GET /api/admin/nutrient-rules
export interface NutrientRuleSearchParams {
  page?: number;
  size?: number;
  sortBy?: "code" | "nutrientCode" | "unit" | "comparison" | "referencePerMeal" | "penalty";
  direction?: "ASC" | "DESC";
}

// POST /api/admin/nutrient-rules/import
export interface NutrientRuleImportResult {
  totalRows: number;
  importedCount: number;
}
