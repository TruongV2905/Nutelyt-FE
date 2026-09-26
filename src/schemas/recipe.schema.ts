import { z } from "zod";

export const INGREDIENT_ROLES = ["MAIN", "SECONDARY", "SEASONING", "SWEETENER", "FAT", "OTHER"] as const;

const ingredientSchema = z.object({
  foodId: z.string().uuid("Bắt buộc chọn nguyên liệu"),
  quantity: z
    .number({ message: "Bắt buộc nhập số lượng" })
    .min(0, "Không được âm")
    .max(1_000_000, "Vượt giới hạn cho phép"),
  unitId: z.string().uuid("Bắt buộc chọn đơn vị"),
  rawText: z.string().max(1000).optional().or(z.literal("")),
  role: z.enum(["MAIN", "SECONDARY", "SEASONING", "SWEETENER", "FAT", "OTHER"]).optional(),
  note: z.string().max(1000).optional().or(z.literal("")),
  optional: z.boolean().optional(),
});

const stepSchema = z.object({
  instruction: z.string().trim().min(1, "Bắt buộc nhập nội dung bước").max(5000),
});

export const adminRecipeSchema = z.object({
  foodId: z.string().uuid("Bắt buộc chọn món ăn (food type = DISH)"),
  name: z.string().trim().min(1, "Bắt buộc nhập tên công thức").max(255),
  description: z.string().max(4000).optional().or(z.literal("")),
  servings: z.number().int().min(1, "Tối thiểu 1").max(1000, "Tối đa 1000"),
  sourceUrl: z.string().max(1000).optional().or(z.literal("")),
  isActive: z.boolean(),
  ingredients: z.array(ingredientSchema).min(1, "Cần ít nhất 1 nguyên liệu").max(100),
  steps: z.array(stepSchema).max(100).optional(),
});

export type AdminRecipeInput = z.infer<typeof adminRecipeSchema>;
