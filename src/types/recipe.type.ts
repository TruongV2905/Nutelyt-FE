import type { FoodType, UnitItem } from "./food.type";

export type RecipeSourceType = "DATASET" | "USER" | "AI" | "ADMIN";
export type IngredientRole = "MAIN" | "SECONDARY" | "SEASONING" | "SWEETENER" | "FAT" | "OTHER";
export type DataConfidence = "KNOWN" | "ESTIMATED" | "UNKNOWN";

export interface RecipeFoodRef {
  id: string;
  name: string;
  type: FoodType;
  category?: string;
  imageUrl?: string;
  brand?: string;
}

// GET /api/admin/recipes -> result.data[]
export interface AdminRecipeSummary {
  id: string;
  food: RecipeFoodRef;
  name: string;
  description?: string;
  servings: number;
  sourceType: RecipeSourceType;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export interface RecipeIngredientItem {
  id: string;
  optional?: boolean;
  food: RecipeFoodRef;
  rawText?: string;
  quantity: number;
  unit: UnitItem;
  role?: IngredientRole;
  note?: string;
  displayOrder?: number;
}

export interface RecipeStepItem {
  id: string;
  stepNumber: number;
  instruction: string;
}

export interface RecipeNutrientItem {
  nutrientId: string;
  code: string;
  name: string;
  unit: string;
  totalAmount: number;
  perServingAmount: number;
  confidence: DataConfidence;
}

export interface RecipeNutritionSummary {
  confidence: DataConfidence;
  servings: number;
  nutrients: RecipeNutrientItem[];
}

// GET /api/admin/recipes/{id}, POST, PUT -> result
export interface AdminRecipeDetail {
  id: string;
  food: RecipeFoodRef;
  name: string;
  description?: string;
  servings: number;
  sourceType: RecipeSourceType;
  sourceUrl?: string;
  ingredients: RecipeIngredientItem[];
  steps: RecipeStepItem[];
  nutrition?: RecipeNutritionSummary;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  sourceName?: string;
  sourceExternalId?: string;
}

export interface AdminRecipeIngredientInput {
  foodId: string;
  quantity: number;
  unitId: string;
  rawText?: string;
  role?: IngredientRole;
  note?: string;
  optional?: boolean;
}

export interface AdminRecipeStepInput {
  instruction: string;
}

// Body cho POST /api/admin/recipes và PUT /api/admin/recipes/{id}
export interface AdminRecipeRequest {
  foodId: string;
  name: string;
  description?: string;
  servings: number;
  sourceUrl?: string;
  isActive?: boolean;
  ingredients: AdminRecipeIngredientInput[]; // bắt buộc, 1..100 phần tử
  steps?: AdminRecipeStepInput[]; // tối đa 100 phần tử
}

// Query params cho GET /api/admin/recipes
export interface AdminRecipeSearchParams {
  page?: number;
  size?: number;
  search?: string;
  sortBy?: "name" | "servings" | "createdAt" | "updatedAt";
  direction?: "ASC" | "DESC";
  category?: string;
  isActive?: boolean;
  foodId?: string;
}
