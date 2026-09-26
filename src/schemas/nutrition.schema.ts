import { z } from "zod";

const CODE_REGEX = /^[A-Z][A-Z0-9_]{0,49}$/;

// Mã nutrient lõi bị khoá cứng đơn vị trong NutritionService.createNutrient (BE)
export const CORE_NUTRIENT_UNITS: Record<string, string> = {
  ENERGY: "kcal",
  PROTEIN: "g",
  CARBOHYDRATE: "g",
  FAT: "g",
  SUGAR: "g",
  FIBER: "g",
  SODIUM: "mg",
};

export const nutrientSchema = z.object({
  code: z.string().regex(CODE_REGEX, "Mã phải viết HOA, bắt đầu bằng chữ, chỉ gồm A-Z 0-9 _"),
  name: z.string().trim().min(1, "Bắt buộc nhập tên").max(100),
  unit: z.string().trim().min(1, "Bắt buộc nhập đơn vị chuẩn").max(20),
  description: z.string().max(500).optional().or(z.literal("")),
});
export type NutrientInput = z.infer<typeof nutrientSchema>;

export const unitSchema = z.object({
  code: z.string().regex(CODE_REGEX, "Mã phải viết HOA, bắt đầu bằng chữ, chỉ gồm A-Z 0-9 _"),
  name: z.string().trim().min(1, "Bắt buộc nhập tên").max(100),
  symbol: z.string().trim().min(1, "Bắt buộc nhập ký hiệu").max(30),
});
export type UnitInput = z.infer<typeof unitSchema>;

const foodNutrientFactSchema = z.object({
  nutrientId: z.string().uuid(),
  amount: z.number().min(0).max(1_000_000),
  basisQuantity: z.number().min(0.0001).max(1_000_000),
  basisUnitId: z.string().uuid(),
});

export const foodNutrientsSchema = z.object({
  nutrients: z.array(foodNutrientFactSchema).max(100),
});
export type FoodNutrientsInput = z.infer<typeof foodNutrientsSchema>;

export const RULE_COMPARISONS = ["ABOVE", "BELOW"] as const;

const ruleCodeSchema = z.string().regex(CODE_REGEX, "Mã phải viết HOA, bắt đầu bằng chữ, chỉ gồm A-Z 0-9 _");

export const nutrientRuleSchema = z.object({
  code: z.string().max(100).regex(CODE_REGEX, "Mã phải viết HOA, bắt đầu bằng chữ, chỉ gồm A-Z 0-9 _"),
  nutrientCode: z.string().max(50).regex(CODE_REGEX, "Mã phải viết HOA, bắt đầu bằng chữ, chỉ gồm A-Z 0-9 _"),
  unit: z.string().trim().min(1, "Bắt buộc nhập đơn vị").max(20),
  comparison: z.enum(RULE_COMPARISONS),
  referencePerMeal: z.number().min(0).max(999_999_999_999_999),
  conditionCodes: z.array(ruleCodeSchema.max(50)).max(100),
  goalCodes: z.array(ruleCodeSchema.max(50)).max(100),
  penalty: z.number().int().min(0).max(100),
  reference: z.string().trim().min(1, "Bắt buộc nhập tham chiếu").max(1000),
});
export type NutrientRuleInput = z.infer<typeof nutrientRuleSchema>;
