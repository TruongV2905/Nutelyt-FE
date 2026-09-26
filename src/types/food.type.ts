export type FoodType = "PACKAGED_PRODUCT" | "DISH" | "INGREDIENT" | "SEASONING" | "BEVERAGE";

export interface UnitItem {
  id: string;
  code: string;
  name: string;
  symbol: string;
}

export interface FoodNutrientItem {
  nutrientId: string;
  code: string;
  name: string;
  unit: string;
  amount: number;
  basisQuantity: number;
  basisUnit: UnitItem;
}

// GET /api/admin/foods -> result.data[]
export interface AdminFoodSummary {
  id: string;
  name: string;
  type: FoodType;
  category?: string;
  imageUrl?: string;
  brand?: string;
  isActive: boolean;
  safetyReviewed: boolean;
}

// GET /api/admin/foods/{id}, POST, PUT -> result
export interface AdminFoodDetail {
  id: string;
  name: string;
  normalizedName: string;
  type: FoodType;
  category?: string;
  description?: string;
  imageUrl?: string;
  barcode?: string;
  brand?: string;
  aliases?: string[];
  nutrients?: FoodNutrientItem[];
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  safetyReviewed: boolean;
  allergyIds?: string[];
  incompatibleDietCodes?: string[];
  sourceName?: string;
  sourceExternalId?: string;
}

// Body cho POST /api/admin/foods và PUT /api/admin/foods/{id}
export interface AdminFoodRequest {
  name: string;
  type: FoodType;
  category?: string;
  description?: string;
  imageUrl?: string;
  barcode?: string;
  brand?: string;
  aliases?: string[];
  safetyReviewed?: boolean;
  allergyIds?: string[];
  incompatibleDietCodes?: string[];
  isActive?: boolean;
}

// Query params cho GET /api/admin/foods
export interface AdminFoodSearchParams {
  page?: number;
  size?: number;
  search?: string;
  sortBy?: "name" | "type" | "category" | "createdAt" | "updatedAt";
  direction?: "ASC" | "DESC";
  type?: FoodType;
  category?: string;
  isActive?: boolean;
}

// Body cho PATCH .../status (dùng chung cho Food và Recipe)
export interface AdminStatusRequest {
  isActive: boolean;
}
