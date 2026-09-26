import { z } from "zod";

export const FOOD_TYPES = ["PACKAGED_PRODUCT", "DISH", "INGREDIENT", "SEASONING", "BEVERAGE"] as const;

export const adminFoodSchema = z.object({
  name: z.string().trim().min(1, "Bắt buộc nhập tên").max(255, "Tối đa 255 ký tự"),
  type: z.enum(FOOD_TYPES, { message: "Bắt buộc chọn loại thực phẩm" }),
  category: z.string().max(150, "Tối đa 150 ký tự").optional().or(z.literal("")),
  description: z.string().max(2000, "Tối đa 2000 ký tự").optional().or(z.literal("")),
  imageUrl: z.string().max(1000, "Tối đa 1000 ký tự").optional().or(z.literal("")),
  barcode: z.string().max(100, "Tối đa 100 ký tự").optional().or(z.literal("")),
  brand: z.string().max(255, "Tối đa 255 ký tự").optional().or(z.literal("")),
  aliases: z.array(z.string().trim().min(1).max(255)).max(100).optional(),
  safetyReviewed: z.boolean().optional(),
  allergyIds: z.array(z.string().uuid()).max(100).optional(),
  incompatibleDietCodes: z.array(z.string().max(50)).max(100).optional(),
  isActive: z.boolean(),
});

export type AdminFoodInput = z.infer<typeof adminFoodSchema>;
