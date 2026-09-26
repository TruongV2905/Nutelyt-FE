# Hướng dẫn kéo API Admin Foods / Recipes / Nutrition lên giao diện

> Tài liệu này bổ sung cho [`AI_CODE_GENERATION_GUIDE.md`](./AI_CODE_GENERATION_GUIDE.md) (quy ước code chung) và
> [`../Nutelyt-BE/admin-api.md`](../Nutelyt-BE/admin-api.md) (API admin cho 4 catalog sức khỏe + dashboard — **không**
> bao gồm 3 nhóm API trong tài liệu này). AI phải đọc toàn bộ tài liệu này trước khi sinh code cho 3 trang
> **Foods**, **Recipes**, **Nutrition**.

## 0. Tóm tắt kết quả rà soát (2026-09-23)

### 0.1. Backend đã có đủ 17 endpoint được yêu cầu

Đã đối chiếu trực tiếp với controller trên nhánh `feature/food-management` (nhánh này đã gộp sẵn cả 3 domain
Food, Recipe, Nutrition — không cần checkout `feature/recipe-management` hay `feature/nutrition-management` vì hai
nhánh đó **không tồn tại** trên remote hiện tại):

- [`AdminFoodController.java`](../Nutelyt-BE/src/main/java/com/nqt/nutelyt_be/controller/AdminFoodController.java) — 6 endpoint, đủ như liệt kê.
- [`AdminRecipeController.java`](../Nutelyt-BE/src/main/java/com/nqt/nutelyt_be/controller/AdminRecipeController.java) — 6 endpoint, đủ như liệt kê.
- [`AdminNutritionController.java`](../Nutelyt-BE/src/main/java/com/nqt/nutelyt_be/controller/AdminNutritionController.java) — 5 endpoint, đủ như liệt kê.

Kết luận: **không thiếu API nào ở BE**. Nếu làm việc trên một nhánh FE khác, chỉ cần đảm bảo BE chạy từ
`feature/food-management` (hoặc nhánh đã merge nó) là có đủ cả 17 endpoint.

### 0.2. Tài liệu hướng dẫn kéo API lên UI: chưa có → tài liệu này tạo mới

`admin-api.md` chỉ mô tả Diet/HealthGoal/MedicalCondition/Allergy (catalog chung) và dashboard Users/Revenue.
Food, Recipe, Nutrition có **model dữ liệu khác hẳn** 4 catalog kia (không dùng `code/displayOrder/color`, có
quan hệ lồng nhau: Recipe → Food + Unit, FoodNutrients → Nutrient + Unit), nên **không thể tái dùng** khối
`CatalogPage`/`CatalogFormDialog`/`catalogResource.ts` hiện có — phải viết resource/trang riêng theo đúng field
của DTO thật (chi tiết ở Phần 2–5).

### 0.3. Supabase upload ảnh: đã có utils nhưng **chưa setup xong**, sẽ lỗi ngay khi build

Kiểm tra `Nutelyt-FE`:

| Thành phần | Trạng thái |
| --- | --- |
| `src/utils/uploadFile.ts` | **Đã có sẵn**, export `uploadFile(file, folder)` — logic chuẩn hoá tên file/folder OK, không cần sửa. |
| `src/services/supabase-storage.service.ts` (import bởi `uploadFile.ts`) | **KHÔNG TỒN TẠI.** `uploadFile.ts` đang import một hàm `uploadPublicStorageObject` từ file này nhưng file chưa được tạo → lỗi resolve module ngay khi build/dev. |
| `src/configs/SupabaseConfig` hoặc client Supabase nào đó | **KHÔNG TỒN TẠI.** Chưa có `createClient` nào trong project. |
| Package `@supabase/supabase-js` trong `package.json` | **CHƯA CÀI.** |
| Biến môi trường Supabase trong `.env` / `.env.example` | **CHƯA CÓ.** Hiện `.env` chỉ có `VITE_API_URL`. |

→ Phần 1 của tài liệu này dựng lại đầy đủ 3 mảnh còn thiếu (package, config client, service upload) để
`uploadFile.ts` chạy được đúng như thiết kế ban đầu của nó, dùng credential Supabase mà người dùng cung cấp:

```
SUPABASE_URL = https://mtubvlyxwpjmlmqbikxq.supabase.co
SUPABASE_PUBLISHABLE_KEY = sb_publishable_pCAvYAy1XiYgQpGRkaG57w_v5Auu0NF
```

Đây là **publishable/anon key** — được thiết kế để nhúng an toàn trong code phía client (khác với `service_role`
key, tuyệt đối không đưa key `service_role` vào FE). Vẫn phải để trong biến môi trường `VITE_...`, không hardcode
trong source, để dễ đổi giữa các môi trường.

---

## Phần 1 — Hoàn thiện hạ tầng upload ảnh Supabase (làm trước tiên)

Field `imageUrl` trong `AdminFoodRequest`/`FoodDetailResponse` là một **chuỗi URL** — BE không nhận file, không
có endpoint upload. Quy trình bắt buộc: **FE upload ảnh lên Supabase Storage trước, lấy `publicUrl`, rồi mới gửi
URL đó vào field `imageUrl` khi gọi `POST/PUT /api/admin/foods`.**

### 1.1. Cài package

```bash
cd Nutelyt-FE
npm install @supabase/supabase-js
```

### 1.2. Biến môi trường

Thêm vào `Nutelyt-FE/.env` và `Nutelyt-FE/.env.example` (KHÔNG commit giá trị thật key nhạy cảm ở repo public,
nhưng publishable key này vốn dùng được ở client nên đặt thẳng trong `.env.example` là chấp nhận được):

```env
VITE_API_URL=http://localhost:8080
VITE_SUPABASE_URL=https://mtubvlyxwpjmlmqbikxq.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_pCAvYAy1XiYgQpGRkaG57w_v5Auu0NF
```

Quy ước project dùng `import.meta.env.VITE_*` (xem `src/configs/api.ts`), nên hai biến trên bắt buộc phải có
tiền tố `VITE_` để Vite expose ra client.

### 1.3. `src/configs/supabaseClient.ts` (file **mới** — đây chính là "SupabaseConfig" người dùng nhắc tới)

```ts
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY");
}

export const supabase = createClient(supabaseUrl, supabaseKey);
```

Đặt trong `src/configs/` (không phải `src/utils/`) vì đây là khởi tạo singleton hạ tầng — đúng trách nhiệm tầng
`configs` theo bảng ở mục 3 của `AI_CODE_GENERATION_GUIDE.md`.

### 1.4. `src/services/supabase-storage.service.ts` (file **mới**, bù đúng phần đang thiếu)

Phải export đúng tên hàm `uploadPublicStorageObject` với chữ ký mà `uploadFile.ts` đang gọi
(`{ bucket, path, file, options: { upsert, contentType } }` → trả về object có `publicUrl`):

```ts
import { supabase } from "@/configs/supabaseClient";

interface UploadPublicStorageObjectParams {
  bucket: string;
  path: string;
  file: File;
  options?: {
    upsert?: boolean;
    contentType?: string;
  };
}

interface UploadPublicStorageObjectResult {
  path: string;
  publicUrl: string;
}

export async function uploadPublicStorageObject({
  bucket,
  path,
  file,
  options,
}: UploadPublicStorageObjectParams): Promise<UploadPublicStorageObjectResult> {
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    upsert: options?.upsert ?? false,
    contentType: options?.contentType,
  });

  if (error) {
    throw new Error(`Upload to Supabase Storage failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);

  return { path, publicUrl: data.publicUrl };
}
```

Đây là hàm HTTP/SDK thuần, không gọi React Hook → đúng chỗ `services/` theo quy ước.

### 1.5. Không sửa `src/utils/uploadFile.ts`

File này đã đúng chuẩn (chuẩn hoá tên folder/file, tạo path theo ngày, gọi `uploadPublicStorageObject` với
bucket `"image_url"`). Sau khi có 1.3 và 1.4, nó sẽ chạy được ngay không cần sửa gì.

### 1.6. Tạo bucket trên Supabase Dashboard (làm 1 lần, thao tác tay — không phải code)

1. Vào Supabase Dashboard của project `mtubvlyxwpjmlmqbikxq` → **Storage**.
2. Tạo bucket tên đúng **`image_url`** (khớp `BUCKET_NAME` trong `uploadFile.ts`), bật **Public bucket**.
3. Vào **Policies** của bucket này, thêm policy cho phép:
   - `SELECT` (đọc) cho `anon`/`public` — để ảnh public xem được qua `publicUrl`.
   - `INSERT` cho `anon` (vì FE dùng publishable key, không có JWT Supabase riêng, admin đăng nhập bằng JWT
     backend của Nutelyt chứ không login Supabase Auth) — chỉ bật nếu chấp nhận rủi ro bất kỳ ai có publishable
     key có thể upload; nếu cần chặt hơn, cân nhắc sau này chuyển upload qua một endpoint BE ký sẵn signed URL.
     Trong phạm vi tài liệu này, dùng đúng theo thiết kế `uploadFile.ts` hiện có: upload trực tiếp bằng
     publishable key.

### 1.7. Component dùng chung `ImageUploadField`

Tạo `src/components/common/ImageUploadField.tsx` để tái dùng cho Food form (và bất kỳ form nào cần ảnh sau này):

```tsx
import { useRef, useState } from "react"
import { toast } from "react-toastify"
import { ImageIcon, Loader2Icon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { uploadFile } from "@/utils/uploadFile"

interface ImageUploadFieldProps {
  value?: string
  onChange: (url: string) => void
  folder?: string
}

export function ImageUploadField({ value, onChange, folder = "foods" }: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    setIsUploading(true)
    try {
      const url = await uploadFile(file, folder)
      onChange(url)
    } catch {
      toast.error("Tải ảnh lên thất bại, vui lòng thử lại")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="flex items-center gap-3">
      {value ? (
        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border border-border">
          <img src={value} alt="preview" className="size-full object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-1 right-1 rounded-full bg-black/60 p-0.5 text-white"
            aria-label="Xóa ảnh"
          >
            <XIcon className="size-3" />
          </button>
        </div>
      ) : (
        <div className="flex size-20 shrink-0 items-center justify-center rounded-lg border border-dashed border-border text-muted-foreground">
          <ImageIcon className="size-6" />
        </div>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isUploading}
        onClick={() => inputRef.current?.click()}
      >
        {isUploading ? <Loader2Icon className="animate-spin" /> : null}
        {value ? "Đổi ảnh" : "Tải ảnh lên"}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  )
}
```

**Quy tắc bắt buộc khi dùng trong form Food**: gọi `uploadFile` xong (state `value` cập nhật `imageUrl`) rồi mới
bấm "Lưu" để submit `AdminFoodRequest`. Không upload ảnh trong lúc submit form — tách hẳn hai bước để tránh
submit form khi ảnh còn đang tải.

---

## Phần 2 — Types khớp 1:1 với DTO backend

Tạo 3 file mới trong `src/types/`. **Không tái dùng `catalog.type.ts`** — model khác hẳn.

### 2.1. `src/types/food.type.ts`

```ts
export type FoodType = "PACKAGED_PRODUCT" | "DISH" | "INGREDIENT" | "SEASONING" | "BEVERAGE";

export interface FoodNutrientItem {
  nutrientId: string;
  code: string;
  name: string;
  unit: string;
  amount: number;
  basisQuantity: number;
  basisUnit: UnitItem;
}

export interface UnitItem {
  id: string;
  code: string;
  name: string;
  symbol: string;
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
```

> Chú ý field sort: BE nhận `direction` với 2 giá trị `ASC`/`DESC` (enum `SortDirection`), **khác** với
> `createInfiniteQueryHook` mặc định dùng `ASCENDING`/`DESCENDING` — nếu dùng `createQueryHook` (khuyến nghị, xem
> Phần 4) thì tự truyền params nên không bị ảnh hưởng bởi default đó.

### 2.2. `src/types/recipe.type.ts`

```ts
import type { FoodType } from "./food.type";
import type { UnitItem } from "./food.type";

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
```

**Ràng buộc quan trọng cần validate ở FE trước khi submit** (để tránh round-trip lỗi 400/409 vô ích):

- `AdminRecipeRequest.foodId` phải là food có `type = DISH` và đang active (BE báo lỗi
  `"food must be active and have the required type"` nếu sai — hiển thị message này cho admin).
- Mỗi `ingredients[].unitId` phải là unit đang active (`"ingredient unit must be active"`).
- `ingredients` bắt buộc có ít nhất 1 dòng, tối đa 100 dòng; `steps` tối đa 100 dòng (có thể để trống).
- `quantity` là số dương, tối đa 7 chữ số nguyên + 4 chữ số thập phân.

### 2.3. `src/types/nutrition.type.ts`

```ts
export interface NutrientItem {
  id: string;
  code: string;
  name: string;
  unit: string;
  description?: string;
}

export interface UnitItem {
  id: string;
  code: string;
  name: string;
  symbol: string;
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
```

Lưu ý: `src/types/food.type.ts` đã khai báo `UnitItem`/`FoodNutrientItem`; `nutrition.type.ts` khai báo lại
`UnitItem` để module này độc lập — khi implement thật, chọn **một nguồn duy nhất** (khuyến nghị: định nghĩa
`UnitItem` trong `food.type.ts` rồi `import type { UnitItem } from "@/types/food.type"` ở `nutrition.type.ts` và
`recipe.type.ts`, xóa phần khai báo trùng) để tránh 2 type trùng tên gây nhầm lẫn.

---

## Phần 3 — Zod schema

Tạo trong `src/schemas/`, tách riêng theo domain, **không** sửa `catalogItem.schema.ts`.

### 3.1. `src/schemas/food.schema.ts`

```ts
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
```

### 3.2. `src/schemas/recipe.schema.ts`

```ts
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
```

### 3.3. `src/schemas/nutrition.schema.ts`

```ts
import { z } from "zod";

const CODE_REGEX = /^[A-Z][A-Z0-9_]{0,49}$/;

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
```

---

## Phần 4 — API resources (tầng `features/*/*.resource.ts`)

Dùng đúng factory có sẵn `createQueryHook`/`createMutationHook` trong `src/hooks/userAPI.ts` (xem cách
`adminUsers.resource.ts` dùng nó) — **không** tạo factory mới, **không** gọi `axios`/`api` trực tiếp trong page.

> **Quy tắc bắt buộc**: KHÔNG import `CatalogItemStatusRequest` từ `@/types/catalog.type` ở đây, dù shape giống
> hệt (`{ isActive: boolean }`) — Phần 2 đã nói rõ "không tái dùng `catalog.type.ts`" cho model Food/Recipe, import
> chéo sang module catalog chỉ vì tiện sẽ phá vỡ ranh giới module. Khai báo riêng `AdminStatusRequest` ngay trong
> `food.type.ts` (và dùng lại cho `recipe.type.ts`):
>
> ```ts
> // thêm vào cuối src/types/food.type.ts
> export interface AdminStatusRequest {
>   isActive: boolean;
> }
> ```

### 4.1. `src/features/admin-foods/adminFoods.resource.ts`

```ts
import { createMutationHook, createQueryHook } from "@/hooks/userAPI"
import type { PageResponse } from "@/types/common.starter"
import type {
  AdminFoodDetail,
  AdminFoodRequest,
  AdminFoodSummary,
  AdminStatusRequest,
  FoodNutrientsRequest,
  FoodNutrientItem,
} from "@/types/food.type"

export const adminFoodKeys = {
  all: ["admin-foods"] as const,
  lists: () => [...adminFoodKeys.all, "list"] as const,
  details: () => [...adminFoodKeys.all, "detail"] as const,
  detail: (id: string) => [...adminFoodKeys.details(), id] as const,
}

export const useAdminFoods = createQueryHook<PageResponse<AdminFoodSummary>>(
  adminFoodKeys.lists(),
  "/api/admin/foods",
)

export const useAdminFoodDetail = createQueryHook<AdminFoodDetail>(
  adminFoodKeys.details(),
  "/api/admin/foods/:id",
)

export const useCreateAdminFood = createMutationHook<AdminFoodDetail, AdminFoodRequest>({
  url: "/api/admin/foods",
  method: "POST",
  queryKeyToInvalidate: adminFoodKeys.lists(),
})

export const useUpdateAdminFood = createMutationHook<AdminFoodDetail, AdminFoodRequest>({
  url: "/api/admin/foods/:id",
  method: "PUT",
  queryKeyToInvalidate: [adminFoodKeys.lists(), adminFoodKeys.details()],
})

export const useUpdateAdminFoodStatus = createMutationHook<AdminFoodDetail, AdminStatusRequest>({
  url: "/api/admin/foods/:id/status",
  method: "PATCH",
  queryKeyToInvalidate: [adminFoodKeys.lists(), adminFoodKeys.details()],
})

export const useDeactivateAdminFood = createMutationHook<null, undefined>({
  url: "/api/admin/foods/:id",
  method: "DELETE",
  queryKeyToInvalidate: adminFoodKeys.lists(),
})

export const useReplaceFoodNutrients = createMutationHook<FoodNutrientItem[], FoodNutrientsRequest>({
  url: "/api/admin/foods/:foodId/nutrients",
  method: "PUT",
  queryKeyToInvalidate: adminFoodKeys.details(),
})
```

**Cách gọi mutation có path param tên khác `:id`** (ở đây là `:foodId`): chỉ cần đặt đúng tên field trong
`pathParams`, `resolveUrl` trong `userAPI.ts` tự thay thế theo tên. **Bắt buộc gọi hook ở top-level component**
(đúng Rules of Hooks), chỉ `mutateAsync(...)` bên trong handler — **không** gọi `useReplaceFoodNutrients()` trực
tiếp bên trong hàm submit/onClick như dạng rút gọn dễ gây hiểu lầm dưới đây minh hoạ sai:

```ts
// ĐÚNG — gọi hook ở top-level, chỉ dùng mutateAsync trong handler
function FoodNutrientsDialog() {
  const replaceMutation = useReplaceFoodNutrients() // top-level, không đặt trong handler

  async function handleSubmit() {
    await replaceMutation.mutateAsync({
      pathParams: { foodId: food.id },
      data: { nutrients: [...] },
    })
  }
}
```

**Cách gọi hook chi tiết 1 bản ghi** (dùng `createQueryHook` với url có `:id`, phải truyền `id` qua object params
đầu tiên — đây chính là chỗ hay bị quên khi AI code, xem lý do bắt buộc ở mục 5.0 ngay dưới đây):

```ts
const detailQuery = useAdminFoodDetail({ id: editingId }, { enabled: Boolean(editingId) })
```

### 4.2. `src/features/admin-recipes/adminRecipes.resource.ts`

```ts
import { createMutationHook, createQueryHook } from "@/hooks/userAPI"
import type { PageResponse } from "@/types/common.starter"
import type { AdminRecipeDetail, AdminRecipeRequest, AdminRecipeSummary } from "@/types/recipe.type"
import type { AdminStatusRequest } from "@/types/food.type"

export const adminRecipeKeys = {
  all: ["admin-recipes"] as const,
  lists: () => [...adminRecipeKeys.all, "list"] as const,
  details: () => [...adminRecipeKeys.all, "detail"] as const,
  detail: (id: string) => [...adminRecipeKeys.details(), id] as const,
}

export const useAdminRecipes = createQueryHook<PageResponse<AdminRecipeSummary>>(
  adminRecipeKeys.lists(),
  "/api/admin/recipes",
)

export const useAdminRecipeDetail = createQueryHook<AdminRecipeDetail>(
  adminRecipeKeys.details(),
  "/api/admin/recipes/:id",
)

export const useCreateAdminRecipe = createMutationHook<AdminRecipeDetail, AdminRecipeRequest>({
  url: "/api/admin/recipes",
  method: "POST",
  queryKeyToInvalidate: adminRecipeKeys.lists(),
})

export const useUpdateAdminRecipe = createMutationHook<AdminRecipeDetail, AdminRecipeRequest>({
  url: "/api/admin/recipes/:id",
  method: "PUT",
  queryKeyToInvalidate: [adminRecipeKeys.lists(), adminRecipeKeys.details()],
})

export const useUpdateAdminRecipeStatus = createMutationHook<AdminRecipeDetail, AdminStatusRequest>({
  url: "/api/admin/recipes/:id/status",
  method: "PATCH",
  queryKeyToInvalidate: [adminRecipeKeys.lists(), adminRecipeKeys.details()],
})

export const useDeactivateAdminRecipe = createMutationHook<null, undefined>({
  url: "/api/admin/recipes/:id",
  method: "DELETE",
  queryKeyToInvalidate: adminRecipeKeys.lists(),
})
```

### 4.3. `src/features/admin-nutrition/adminNutrition.resource.ts`

```ts
import { createMutationHook, createQueryHook } from "@/hooks/userAPI"
import type { NutrientItem, NutrientRequest, UnitItem, UnitRequest } from "@/types/nutrition.type"

export const adminNutritionKeys = {
  units: ["admin-nutrition", "units"] as const,
  nutrients: ["admin-nutrition", "nutrients"] as const,
}

// Trả về List<UnitResponse> thuần (không phân trang) -> generic là mảng
export const useAdminUnits = createQueryHook<UnitItem[]>(
  adminNutritionKeys.units,
  "/api/admin/units",
)

export const useCreateAdminUnit = createMutationHook<UnitItem, UnitRequest>({
  url: "/api/admin/units",
  method: "POST",
  queryKeyToInvalidate: adminNutritionKeys.units,
})

export const useAdminNutrients = createQueryHook<NutrientItem[]>(
  adminNutritionKeys.nutrients,
  "/api/admin/nutrients",
)

export const useCreateAdminNutrient = createMutationHook<NutrientItem, NutrientRequest>({
  url: "/api/admin/nutrients",
  method: "POST",
  queryKeyToInvalidate: adminNutritionKeys.nutrients,
})
```

**Khác biệt quan trọng so với catalog**: `GET /api/admin/units` và `GET /api/admin/nutrients` trả `result` là
**mảng thuần** (`List<UnitResponse>`), **không có** `metadata`/phân trang như `PageResponse`. Đừng lấy
`result.data`/`result.metadata` cho 2 API này — lấy thẳng `result` (mảng). Đây là lỗi rất dễ mắc nếu copy y
nguyên logic từ `CatalogPage`.

---

## Phần 5 — Trang quản trị (`src/pages/admin/`)

### 5.0. Quy tắc bắt buộc: dialog Sửa phải tự fetch chi tiết, KHÔNG dùng lại dữ liệu của dòng trong bảng

Đây là khác biệt quan trọng nhất so với `CatalogFormDialog` hiện có — **rất dễ bị AI copy sai** nếu chỉ nhìn
pattern cũ, nên tách riêng thành mục cảnh báo:

- `CatalogItem` (Diet/HealthGoal/...) là model phẳng — 1 dòng trong bảng list đã chứa đủ mọi field để sửa, nên
  `CatalogFormDialog` nhận thẳng `editingItem: CatalogItem | null` từ dòng bảng.
- `AdminFoodSummary`/`AdminRecipeSummary` (kết quả `GET .../foods`, `GET .../recipes`) là bản **rút gọn**,
  **không có** `description`, `barcode`, `aliases`, `allergyIds`, `incompatibleDietCodes`, `nutrients` (Food)
  hay `ingredients`, `steps`, `sourceUrl` (Recipe). Nếu mở form Sửa mà chỉ truyền object từ dòng bảng vào, các
  field trên sẽ luôn rỗng/`undefined` và submit `PUT` sẽ **ghi đè mất dữ liệu thật** (vì `PUT` là replace toàn
  bộ, không phải patch từng phần).

**Bắt buộc**: `FoodFormDialog`/`RecipeFormDialog` chỉ nhận `editingId: string | null` (không nhận cả object), tự
gọi `useAdminFoodDetail({ id: editingId }, { enabled: Boolean(editingId) })` /
`useAdminRecipeDetail({ id: editingId }, { enabled: Boolean(editingId) })` bên trong, hiển thị `Skeleton`/loading
trong lúc chờ, chỉ set giá trị form (`toFormValues(detailQuery.data.result)`) sau khi `detailQuery.isSuccess`.
Nút "Sửa" trên bảng chỉ set `editingId = item.id` rồi mở dialog, không truyền nguyên object dòng bảng.

### 5.1. `FoodsPage.tsx`

Route `/admin/foods`. Bố cục theo đúng pattern `UsersPage.tsx` (state filter đồng bộ qua `useSearchParams`,
debounce search 400ms qua `useDebounce`).

- Thanh filter: ô tìm kiếm (`search`), `Select` lọc `type` (5 giá trị `FOOD_TYPES`), `Select` lọc `isActive`
  (Tất cả/Hoạt động/Ngừng hoạt động).
- Bảng: ảnh nhỏ (dùng `imageUrl`, fallback icon), `name`, `type`, `category`, `brand`, badge `safetyReviewed`,
  `Switch` bật/tắt gọi `useUpdateAdminFoodStatus` (payload `{ isActive }`), nút Sửa mở `FoodFormDialog`, nút Xóa
  mở `ConfirmDialog` gọi `useDeactivateAdminFood`.

  **Vì sao có cả `Switch` lẫn nút Xóa dù cùng đụng `isActive`**: đề bài yêu cầu kéo đủ cả `PATCH .../status` lẫn
  `DELETE ...` lên UI (2 endpoint riêng biệt), nên UI cũng phải có đủ 2 hành động — không được gộp làm một hay bỏ
  bớt cái nào. Khác biệt hành vi: `Switch` là hành động 2 chiều (bật ⇄ tắt qua `PATCH`, body có `isActive`), còn
  nút Xóa gọi `DELETE` — luôn set `isActive=false` một chiều, **không nhận body**, không phải xóa cứng khỏi DB.
  Dùng label "Ngừng cung cấp" (không dùng "Xóa vĩnh viễn") cho nút này để đúng bản chất. **Lưu ý bắt buộc**: sau
  khi bấm nút này, dòng food **vẫn còn trong bảng** (API search mặc định trả cả active lẫn inactive khi không
  truyền `isActive` — không tự ẩn dòng đi), chỉ badge/`Switch` chuyển sang trạng thái tắt; không code logic filter
  dòng đó ra khỏi UI sau khi xóa vì sẽ sai với hành vi thật của API.
- Nút "Thêm mới" mở `FoodFormDialog` (create). Nút phụ trên mỗi dòng "Dinh dưỡng" mở `FoodNutrientsDialog` để
  sửa nutrient facts của food đó (gọi riêng `useAdminFoodDetail` lấy `nutrients` hiện có, và
  `useReplaceFoodNutrients` để lưu).
- Phân trang: `DataTablePagination` với `metadata` từ `useAdminFoods({...}).data?.result.metadata`.

### 5.2. `FoodFormDialog.tsx` (đặt tại `src/features/admin-foods/`)

Form field theo đúng `adminFoodSchema`:

| Field | Control | Ghi chú |
| --- | --- | --- |
| `name` | `Input` bắt buộc | |
| `type` | `Select` 5 giá trị `FOOD_TYPES` | bắt buộc |
| `category` | `Input` | |
| `description` | `Textarea` | |
| `imageUrl` | `ImageUploadField` (Phần 1.7) | value là URL, không phải file |
| `barcode` | `Input` | |
| `brand` | `Input` | |
| `aliases` | Input dạng "tag list" (nhập, Enter để thêm, hiển thị `Badge` có nút xóa) | mảng string |
| `safetyReviewed` | `Switch` | |
| `allergyIds` | Danh sách `Badge`/checkbox có thể bấm chọn nhiều (xem cảnh báo bên dưới) từ `GET /api/allergies/active` | mảng UUID |
| `incompatibleDietCodes` | Tương tự, từ `GET /api/diets/active`, lấy field `code` | mảng string code |
| `isActive` | `Switch` | |

**Cảnh báo quan trọng về UI**: `src/components/ui/select.tsx` hiện tại là wrapper của Radix `Select.Root`
(single-value, không có prop `multiple`). **Không dùng `<Select>` cho `allergyIds`/`incompatibleDietCodes`** —
đây là lỗi rất dễ mắc vì trực giác đặt tên "multi-select". Cách làm đúng với component đang có sẵn: render danh
sách checkbox thường (`<input type="checkbox">` + `Label`, tự style bằng Tailwind — chưa có sẵn component
`Checkbox` trong `src/components/ui/`) hoặc render mỗi lựa chọn thành 1 `Badge` bấm để toggle chọn/bỏ chọn
(`variant={selected ? "default" : "outline"}`, `onClick` toggle trong mảng state). Nếu team muốn dùng component
`Checkbox` chuẩn shadcn, chạy `npx shadcn@latest add checkbox` trước — không tự chế component mới ngoài 2 cách
trên nếu không cài thêm.

Submit: `create` → `useCreateAdminFood`; `update` → `useUpdateAdminFood` với `pathParams: { id: editingId }`
(xem quy tắc bắt buộc dùng `editingId` thay vì object dòng bảng ở Phần 5.0).
Bắt lỗi 409 cụ thể theo message BE trả (`multiple active foods share this barcode`,
`a recipe output food must remain a dish`, `a recipe ingredient must remain an ingredient or seasoning`) và hiện
`toast.error(err.response?.data?.message)` thay vì message chung chung, vì các lỗi này rất dễ gặp khi admin đổi
`type` của food đang được dùng làm nguyên liệu/món ăn trong recipe.

### 5.3. `FoodNutrientsDialog.tsx`

Form động: danh sách dòng `{ nutrientId, amount, basisQuantity, basisUnitId }`.

- `nutrientId`: `Select` lấy từ `useAdminNutrients()` (danh sách nutrient active).
- `basisUnitId`: `Select` lấy từ `useAdminUnits()`.
- Nút "Thêm dòng" / xóa dòng. Không cho trùng `nutrientId` trong cùng danh sách (validate FE trước, BE cũng chặn
  bằng lỗi `duplicate nutrient in food facts`).
- **Khởi tạo giá trị ban đầu**: lấy `food.nutrients` (kiểu `FoodNutrientItem[]`, có sẵn từ `useAdminFoodDetail`)
  rồi **map sang `FoodNutrientFactInput[]`** trước khi đổ vào form — đây là dữ liệu response lồng object
  (`basisUnit: UnitItem`), khác hẳn shape mà `PUT` yêu cầu (`basisUnitId: string`):
  ```ts
  const initialFacts: FoodNutrientFactInput[] = (food.nutrients ?? []).map((n) => ({
    nutrientId: n.nutrientId,
    amount: n.amount,
    basisQuantity: n.basisQuantity,
    basisUnitId: n.basisUnit.id,
  }))
  ```
- Submit gọi `useReplaceFoodNutrients` — **đây là thay thế toàn bộ (PUT)**, không phải thêm từng dòng: phải gửi
  đủ tất cả facts hiện có (đã map như trên) + facts mới trong 1 lần gọi, gửi mảng rỗng nghĩa là **xóa hết**.

### 5.4. `RecipesPage.tsx`

Route `/admin/recipes`. Tương tự `FoodsPage` nhưng filter khác: `search`, `category` (input text — kế thừa từ
`RecipeSearchRequest`, lọc theo category của food, KHÔNG có filter `type` vì recipe không có field `type` riêng),
`isActive`, và `foodId` (lọc theo 1 món ăn cụ thể — dùng `FoodCombobox`, xem Phần 6).

Bảng: `food.name` (kèm ảnh nhỏ `food.imageUrl`), `name` (tên recipe), `servings`, `sourceType` (badge), số lượng
`ingredients.length`, `Switch` gọi `useUpdateAdminRecipeStatus`, nút Sửa mở `RecipeFormDialog`, nút Xóa gọi
`useDeactivateAdminRecipe` — cùng bản chất 2 endpoint riêng biệt và cùng lưu ý "dòng vẫn còn trong bảng sau khi
xóa" như đã giải thích ở `FoodsPage` (Phần 5.1).

### 5.5. `RecipeFormDialog.tsx`

Form phức tạp nhất trong 3 domain — làm đúng theo `adminRecipeSchema`:

1. `foodId`: **`FoodCombobox filterTypes={["DISH"]}`** — BE ép cứng `requireFood(foodId, Set.of(FoodType.DISH))`
   (`RecipeService.java:169`), food phải `type=DISH` và đang active, sai sẽ trả 400
   `"food must be active and have the required type"`.
2. `name`, `description`, `servings` (number input), `sourceUrl`, `isActive`.
3. **Ingredients** (mảng động, tối thiểu 1 dòng): mỗi dòng có
   - `foodId`: **`FoodCombobox filterTypes={["INGREDIENT", "SEASONING"]}`** — BE ép cứng
     `requireFood(foodId, Set.of(FoodType.INGREDIENT, FoodType.SEASONING))` (`RecipeService.java:172`), **chỉ
     đúng 2 loại này** được chấp nhận (không phải `DISH`/`BEVERAGE`/`PACKAGED_PRODUCT`), sai sẽ trả 400 tương tự
     lỗi trên. Lọc sẵn theo `filterTypes` ở FE (xem cơ chế lọc client-side vì BE chỉ nhận 1 `type` mỗi lần, ở
     Phần 6) để admin không chọn nhầm ngay từ đầu, đỡ round-trip lỗi 400.
   - `quantity`: number input.
   - `unitId`: `Select` từ `useAdminUnits()`.
   - `role`: `Select` optional 6 giá trị `INGREDIENT_ROLES`.
   - `note`, `optional` (`Switch`).
   - Nút xóa dòng, nút "Thêm nguyên liệu".
4. **Steps** (mảng động, optional): mỗi dòng 1 `Textarea` cho `instruction`, có nút thêm/xóa/kéo-thả đổi thứ tự
   (thứ tự trong mảng = `stepNumber`, BE tự đánh số theo index gửi lên).

Submit → `useCreateAdminRecipe`/`useUpdateAdminRecipe`. Khi edit, **map từ `AdminRecipeDetail` sang
`AdminRecipeRequest`**: lấy `ingredients[].food.id` → `foodId`, `ingredients[].unit.id` → `unitId`, bỏ các field
chỉ-đọc (`id`, `displayOrder`, `nutrition`, `createdAt`, `updatedAt`, `sourceType`, `sourceName`,
`sourceExternalId` không có trong `AdminRecipeRequest`).

Sau khi lưu thành công, nếu muốn hiển thị dinh dưỡng ước tính (`nutrition.nutrients`), chỉ đọc được sau khi
BE trả lại `AdminRecipeDetail` mới nhất (field `nutrition` là tính toán tự động, **không** gửi lên khi tạo/sửa).

**Lưu ý kiểu dữ liệu số trên input HTML**: `<input type="number">` luôn trả `e.target.value` dạng `string`. Mọi
field số (`servings`, `ingredients[].quantity`, và tương tự `amount`/`basisQuantity` ở `FoodNutrientsDialog`)
phải convert bằng `Number(e.target.value)` (hoặc `e.target.value === "" ? undefined : Number(e.target.value)`
nếu field optional) **trước khi** `setState`/đưa vào zod `safeParse` — đúng cách `CatalogFormDialog.tsx` đang làm
với `displayOrder`. Nếu để nguyên string, `adminRecipeSchema`/`foodNutrientsSchema` (kiểu `z.number()`) sẽ luôn
báo lỗi validate hoặc BE trả 400 do JSON gửi lên là string thay vì number.

### 5.6. `NutritionPage.tsx` (route riêng `/admin/nutrition`, KHÔNG gộp vào menu Foods & Recipes)

`src/components/ui/` hiện **chưa có component `Tabs`** — dùng bố cục 2 khối `Card` xếp dọc (giống các block filter
trong `UsersPage.tsx`), **không** dựng tab tự chế hoặc giả định có sẵn `Tabs`: **Đơn vị (Units)** và **Chất dinh
dưỡng (Nutrients)**, mỗi khối là 1 `Card` riêng có bảng + nút "Thêm mới" của chính nó. (Nếu sau này muốn dùng tab
thật, chạy `npx shadcn@latest add tabs` trước.) Cả hai API chỉ có List + Create (không có Update/Delete ở BE
hiện tại → **không** làm nút Sửa/Xóa trên UI, tránh gọi API không tồn tại).

- Khối Units: bảng `code`, `name`, `symbol`; nút "Thêm đơn vị" mở dialog form theo `unitSchema`, gọi
  `useCreateAdminUnit`. Lỗi 409 `"unit code already exists"` → set lỗi field `code`.
- Khối Nutrients: bảng `code`, `name`, `unit`, `description`; nút "Thêm chất dinh dưỡng" mở dialog theo
  `nutrientSchema`, gọi `useCreateAdminNutrient`. Lỗi 409 `"nutrient code already exists"` → set lỗi field
  `code`. Lỗi 400 `"nutrient unit must be <standardUnit>"` khi `code` là một trong các mã nutrient lõi có đơn vị
  chuẩn cố định — hiện message BE trả nguyên văn cho admin biết cần sửa field `unit`.

  **7 mã lõi bị khoá cứng đơn vị trong `NutritionService.createNutrient`** (nếu `code` trùng 1 trong 7 mã này mà
  `unit` khác giá trị tương ứng, BE luôn trả 400 — nên validate/gợi ý sẵn ở FE để không mất công gọi API):

  | `code` | `unit` bắt buộc |
  | --- | --- |
  | `ENERGY` | `kcal` |
  | `PROTEIN` | `g` |
  | `CARBOHYDRATE` | `g` |
  | `FAT` | `g` |
  | `SUGAR` | `g` |
  | `FIBER` | `g` |
  | `SODIUM` | `mg` |

  Cách làm khuyến nghị: trong `NutrientFormDialog`, khi admin gõ `code` khớp 1 trong 7 mã trên, tự động điền
  (và có thể khoá không cho sửa) field `unit` theo bảng trên. Mã khác 7 mã này thì `unit` tự do theo
  `nutrientSchema` (không giới hạn giá trị, chỉ giới hạn độ dài).

---

## Phần 6 — Component dùng chung: `FoodCombobox`

`GET /api/admin/foods` có phân trang (có thể hàng trăm/ngàn dòng) nên **không dùng `Select` liệt kê hết** như
Units/Nutrients. Tạo `src/components/common/FoodCombobox.tsx`: input tìm kiếm debounce 300ms gọi
`useAdminFoods({ search, size: 10, ...extraParams })`, hiển thị dropdown kết quả, chọn 1 item set `foodId` +
hiển thị tên đã chọn. Interface:

```ts
interface FoodComboboxProps {
  value?: string // foodId đã chọn
  onChange: (foodId: string, food: AdminFoodSummary) => void
  filterTypes?: FoodType[] // truyền mảng vì có chỗ cần lọc nhiều loại cùng lúc (xem Phần 5.5)
  placeholder?: string
}
```

Component gọi `useAdminFoods({ search, size: 10, isActive: true, type: filterTypes?.length === 1 ? filterTypes[0] : undefined })`.
Vì `AdminFoodSearchParams.type` ở BE chỉ nhận **1 giá trị enum** (không phải mảng — xem `FoodSearchRequest.java`,
field `type` là `FoodType` đơn, không phải `Set<FoodType>`), khi `filterTypes` có **nhiều hơn 1** giá trị (trường
hợp chọn nguyên liệu, xem Phần 5.5) thì **không gửi `type` lên BE** — gọi API không lọc theo type, rồi **lọc lại
ở phía client** trên kết quả trả về (`results.filter(f => filterTypes.includes(f.type))`) trước khi hiển thị
dropdown. Chỉ khi `filterTypes` có đúng 1 phần tử (trường hợp `foodId` của recipe, luôn là `["DISH"]`) mới gửi
thẳng `type` lên BE để tận dụng lọc phía server (nhanh hơn, đỡ tải dữ liệu thừa).

Không cần cài thêm package `cmdk`/cài `components/ui/command.tsx` mới nếu muốn tối giản — có thể dựng bằng
`Input` + danh sách `<button>` tuyệt đối định vị bên dưới (pattern giống search box đã có trong `UsersPage.tsx`,
chỉ thêm phần render dropdown kết quả). Nếu team muốn UX combobox chuẩn shadcn, chạy
`npx shadcn@latest add popover command` trước rồi build lại theo pattern `Command`/`Popover` — không bắt buộc
cho phạm vi tài liệu này.

---

## Phần 7 — Routes, ROUTE constants, Sidebar

### 7.1. `src/models/routePath.ts` — thêm

```ts
export const ROUTE = {
  // ...giữ nguyên các dòng hiện có...
  ADMIN_FOODS: "/admin/foods",
  ADMIN_RECIPES: "/admin/recipes",
  ADMIN_NUTRITION: "/admin/nutrition",
} as const;
```

### 7.2. `src/configs/router.tsx` — thêm import + route bên trong nhánh `AdminLayout`

```tsx
import FoodsPage from "@/pages/admin/FoodsPage"
import RecipesPage from "@/pages/admin/RecipesPage"
import NutritionPage from "@/pages/admin/NutritionPage"

// ...
{ path: ROUTE.ADMIN_FOODS, element: <FoodsPage /> },
{ path: ROUTE.ADMIN_RECIPES, element: <RecipesPage /> },
{ path: ROUTE.ADMIN_NUTRITION, element: <NutritionPage /> },
```

### 7.3. `src/components/Sidebar/SidebarMenu.tsx` — thêm menu

Theo đúng yêu cầu: **Foods** và **Recipes** gộp chung 1 mục cha "Foods & Recipes" có submenu; **Nutrition** là
mục **riêng biệt, ngang hàng**, không nằm trong submenu đó. `MenuItem` đã hỗ trợ sẵn `submenu?: MenuItem[]`
(xem `types.ts`), không cần sửa component, chỉ thêm data:

```tsx
import { UtensilsIcon, BookOpenIcon, FlaskConicalIcon } from "lucide-react"
// ...thêm vào mảng MENU_ITEMS, ví dụ sau mục "allergies":
{
  id: "foods-recipes",
  label: "Thực phẩm & Công thức",
  icon: UtensilsIcon,
  submenu: [
    { id: "foods", label: "Thực phẩm", icon: UtensilsIcon, href: ROUTE.ADMIN_FOODS },
    { id: "recipes", label: "Công thức", icon: BookOpenIcon, href: ROUTE.ADMIN_RECIPES },
  ],
},
{
  id: "nutrition",
  label: "Dinh dưỡng",
  icon: FlaskConicalIcon,
  href: ROUTE.ADMIN_NUTRITION,
},
```

Mục cha `foods-recipes` **không có `href`** → `SidebarMenuItem` tự render dạng nút toggle submenu (đã xử lý sẵn
trong component, xem điều kiện `item.href && !hasSubmenu` ở `SidebarMenuItem.tsx`), không cần sửa logic hiển thị.

---

## Phần 8 — Bảng lỗi HTTP cần xử lý trên UI

| Domain | HTTP | Tình huống | Cách xử lý UI đề xuất |
| --- | --- | --- | --- |
| Food | 400 | Thiếu `name`/`type`, alias trùng/rỗng, allergy/diet code không tồn tại hoặc inactive | `toast.error(message)` + set lỗi field tương ứng nếu map được |
| Food | 404 | `id` không tồn tại | Điều hướng lại danh sách, `toast.error("Không tìm thấy thực phẩm")` |
| Food | 409 | Trùng barcode giữa food active khác; đổi `type` vi phạm ràng buộc đang được recipe dùng | Hiện đúng message BE, không cho submit lại cho tới khi sửa `type`/`barcode` |
| Recipe | 400 | `foodId` sai loại/không active; `unitId` không active; thiếu ingredient | Hiện message BE tại vị trí dòng ingredient liên quan nếu xác định được |
| Recipe | 404 | `id` không tồn tại | Tương tự Food |
| Nutrition (units/nutrients) | 400 | Sai định dạng `code`, sai `unit` chuẩn của nutrient lõi | Set lỗi field `code`/`unit` |
| Nutrition (units/nutrients) | 409 | `code` đã tồn tại | Set lỗi field `code`: "Mã đã tồn tại" |
| Food nutrients (PUT) | 400 | `nutrientId`/`basisUnitId` không tồn tại/inactive, trùng `nutrientId` trong request | Hiện message BE, không cho lưu |
| Tất cả | 401 | JWT hết hạn | Theo interceptor có sẵn ở `src/configs/api.ts`, tự động về `/auth/login`, không cần xử lý thêm |
| Tất cả | 403 | Không phải ADMIN | Hiện trang/khối "Không có quyền" |

---

## Phần 9 — Checklist thực hiện theo đúng thứ tự (dành cho AI code)

Làm đúng thứ tự sau để không bị lỗi import/module chưa tồn tại giữa chừng:

1. [ ] `npm install @supabase/supabase-js` trong `Nutelyt-FE`.
2. [ ] Thêm `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` vào `.env` và `.env.example`.
3. [ ] Tạo `src/configs/supabaseClient.ts` (Phần 1.3).
4. [ ] Tạo `src/services/supabase-storage.service.ts` (Phần 1.4).
5. [ ] Tạo bucket Storage `image_url` (Public) + policy trên Supabase Dashboard (thao tác tay, Phần 1.6).
6. [ ] Tạo `src/components/common/ImageUploadField.tsx` (Phần 1.7).
7. [ ] Kiểm tra `src/utils/uploadFile.ts` build được, không còn lỗi resolve module.
8. [ ] Tạo `src/types/food.type.ts`, `recipe.type.ts`, `nutrition.type.ts` (Phần 2) — gộp `UnitItem` về 1 nguồn.
9. [ ] Tạo `src/schemas/food.schema.ts`, `recipe.schema.ts`, `nutrition.schema.ts` (Phần 3).
10. [ ] Tạo 3 resource file trong `src/features/admin-foods/`, `admin-recipes/`, `admin-nutrition/` (Phần 4).
11. [ ] Tạo `src/components/common/FoodCombobox.tsx` (Phần 6).
12. [ ] Tạo các trang: `FoodsPage.tsx`, `FoodFormDialog.tsx`, `FoodNutrientsDialog.tsx` (Phần 5.1–5.3) — nhớ áp
    dụng quy tắc bắt buộc ở Phần 5.0 (dialog Sửa tự fetch detail qua `editingId`, không nhận object dòng bảng).
13. [ ] Tạo các trang: `RecipesPage.tsx`, `RecipeFormDialog.tsx` (Phần 5.4–5.5) — áp dụng quy tắc Phần 5.0 tương tự.
14. [ ] Tạo `NutritionPage.tsx` (Phần 5.6).
15. [ ] Thêm 3 route mới vào `ROUTE` (`routePath.ts`) và `router.tsx` (Phần 7.1–7.2).
16. [ ] Thêm menu "Thực phẩm & Công thức" (submenu Foods/Recipes) + mục riêng "Dinh dưỡng" vào `SidebarMenu.tsx` (Phần 7.3).
17. [ ] Chạy `npm run lint` và `npm run build` ở `Nutelyt-FE`, sửa hết lỗi TypeScript/ESLint trước khi coi là xong.

## Phần 10 — Kiểm thử thủ công tối thiểu trước khi bàn giao

1. Đăng nhập ADMIN → vào "Thực phẩm & Công thức" → "Thực phẩm": tạo mới 1 food `type=DISH`, upload ảnh thật (ảnh
   phải hiển thị đúng qua URL Supabase công khai), lưu thành công, thấy trong danh sách.
2. Sửa food vừa tạo, đổi `isActive=false` bằng Switch trong bảng, tải lại danh sách vẫn giữ đúng trạng thái.
3. Mở "Dinh dưỡng" (Nutrition) trang riêng, thêm 1 unit mới (`code` viết hoa hợp lệ), thêm 1 nutrient mới; thử
   tạo trùng `code` → phải báo lỗi 409 rõ ràng trên field `code`.
4. Vào "Công thức" → tạo recipe mới gắn với food `DISH` vừa tạo, thêm ít nhất 2 ingredient (chọn food khác loại
   `INGREDIENT`, chọn unit vừa tạo ở bước 3), thêm 2 bước hướng dẫn, lưu thành công.
5. Vào lại food ở bước 1, mở "Dinh dưỡng" của food, thêm 1 fact nutrient dùng nutrient/unit đã tạo, lưu, mở lại
   để xác nhận dữ liệu được replace đúng (PUT thay toàn bộ, không cộng dồn).
6. Test lỗi: sửa `type` của food đang là nguyên liệu trong recipe sang `BEVERAGE` → phải nhận lỗi 409 và hiển thị
   message rõ ràng, không crash trang.
