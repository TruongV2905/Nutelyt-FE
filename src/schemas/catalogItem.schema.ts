import { z } from "zod";

export const catalogItemSchema = z.object({
  code: z.string().trim().min(1, "Bắt buộc nhập mã").max(50, "Tối đa 50 ký tự"),
  name: z.string().trim().min(1, "Bắt buộc nhập tên").max(100, "Tối đa 100 ký tự"),
  description: z
    .string()
    .max(500, "Tối đa 500 ký tự")
    .optional()
    .or(z.literal("")),
  iconName: z
    .string()
    .max(100, "Tối đa 100 ký tự")
    .optional()
    .or(z.literal("")),
  iconFamily: z
    .string()
    .max(50, "Tối đa 50 ký tự")
    .optional()
    .or(z.literal("")),
  displayOrder: z
    .union([z.number().int().min(0, "Không được âm"), z.nan()])
    .optional(),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Định dạng màu phải là #RRGGBB")
    .optional()
    .or(z.literal("")),
  isActive: z.boolean(),
});

export type CatalogItemInput = z.infer<typeof catalogItemSchema>;
