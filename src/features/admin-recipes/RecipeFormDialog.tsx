import { useState } from "react"
import { toast } from "react-toastify"
import { PlusIcon, Trash2Icon } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Skeleton } from "@/components/ui/skeleton"
import { getApiErrorMessage } from "@/hooks/userAPI"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FoodCombobox } from "@/components/common/FoodCombobox"
import { EmptyState } from "@/components/common/DataState"
import { cn } from "cn"
import { adminRecipeSchema, INGREDIENT_ROLES } from "@/schemas/recipe.schema"
import type { AdminRecipeInput } from "@/schemas/recipe.schema"
import type {
  AdminRecipeIngredientInput,
  AdminRecipeRequest,
  IngredientRole,
} from "@/types/recipe.type"
import type { AdminFoodSummary } from "@/types/food.type"
import {
  useAdminRecipeDetail,
  useCreateAdminRecipe,
  useUpdateAdminRecipe,
} from "@/features/admin-recipes/adminRecipes.resource"
import { useAdminUnits } from "@/features/admin-nutrition/adminNutrition.resource"

const ROLE_LABEL: Record<IngredientRole, string> = {
  MAIN: "Chính",
  SECONDARY: "Phụ",
  SEASONING: "Gia vị",
  SWEETENER: "Chất ngọt",
  FAT: "Chất béo",
  OTHER: "Khác",
}

interface IngredientRow extends AdminRecipeIngredientInput {
  key: string
  foodLabel?: string
}

interface StepRow {
  key: string
  instruction: string
}

let rowSeq = 0
function nextKey(prefix: string) {
  rowSeq += 1
  return `${prefix}-${rowSeq}`
}

function newIngredientRow(): IngredientRow {
  return {
    key: nextKey("ing"),
    foodId: "",
    quantity: 0,
    unitId: "",
    rawText: "",
    role: undefined,
    note: "",
    optional: false,
  }
}

function newStepRow(instruction = ""): StepRow {
  return { key: nextKey("step"), instruction }
}

interface RecipeFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingId: string | null
}

export function RecipeFormDialog({ open, onOpenChange, editingId }: RecipeFormDialogProps) {
  const isEditing = Boolean(editingId)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Cập nhật công thức" : "Thêm công thức mới"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Chỉnh sửa món ăn, nguyên liệu và các bước thực hiện."
              : "Tạo công thức ADMIN cho một món ăn (food type = DISH) đang hoạt động."}
          </DialogDescription>
        </DialogHeader>

        {open && (
          <RecipeForm
            key={editingId ?? "create"}
            editingId={editingId}
            onDone={() => onOpenChange(false)}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

interface RecipeFormProps {
  editingId: string | null
  onDone: () => void
  onCancel: () => void
}

function RecipeForm({ editingId, onDone, onCancel }: RecipeFormProps) {
  const isEditing = Boolean(editingId)

  // Quy tắc bắt buộc: dialog Sửa tự fetch chi tiết qua editingId, không nhận dữ liệu rút gọn từ dòng bảng
  // (AdminRecipeSummary thiếu ingredients/steps/sourceUrl).
  const detailQuery = useAdminRecipeDetail({ id: editingId ?? "" }, { enabled: isEditing })
  const unitsQuery = useAdminUnits()

  const [foodId, setFoodId] = useState("")
  const [foodLabel, setFoodLabel] = useState("")
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [servings, setServings] = useState<number>(1)
  const [sourceUrl, setSourceUrl] = useState("")
  const [isActive, setIsActive] = useState(true)
  const [ingredients, setIngredients] = useState<IngredientRow[]>([newIngredientRow()])
  const [steps, setSteps] = useState<StepRow[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Dữ liệu detail tải bất đồng bộ — điều chỉnh state ngay trong lúc render (thay vì
  // useEffect) khi tham chiếu response thay đổi, tránh vòng render thừa.
  // Khởi tạo là undefined (không lấy detailQuery.data ngay) để trường hợp query đã có
  // sẵn trong cache (mở lại cùng 1 bản ghi) vẫn kích hoạt đồng bộ state form.
  const [prevDetailData, setPrevDetailData] = useState<typeof detailQuery.data>(undefined)
  if (detailQuery.data !== prevDetailData) {
    setPrevDetailData(detailQuery.data)
    const recipe = detailQuery.data?.result
    if (recipe) {
      setFoodId(recipe.food.id)
      setFoodLabel(recipe.food.name)
      setName(recipe.name)
      setDescription(recipe.description ?? "")
      setServings(recipe.servings)
      setSourceUrl(recipe.sourceUrl ?? "")
      setIsActive(recipe.isActive)
      setIngredients(
        recipe.ingredients?.length
          ? recipe.ingredients.map((ing) => ({
              key: nextKey("ing"),
              // Dữ liệu DATASET cũ có thể thiếu food/unit (import trước khi ràng buộc
              // NOT NULL được áp dụng) — không được giả định luôn tồn tại, nếu không sẽ
              // crash trắng trang khi mở sửa đúng công thức bị thiếu dữ liệu này.
              foodId: ing.food?.id ?? "",
              foodLabel: ing.food?.name,
              quantity: ing.quantity,
              unitId: ing.unit?.id ?? "",
              rawText: ing.rawText ?? "",
              role: ing.role,
              note: ing.note ?? "",
              optional: ing.optional ?? false,
            }))
          : [newIngredientRow()],
      )
      setSteps((recipe.steps ?? []).map((s) => newStepRow(s.instruction)))
    }
  }

  const createMutation = useCreateAdminRecipe()
  const updateMutation = useUpdateAdminRecipe()
  const isPending = createMutation.isPending || updateMutation.isPending
  const isLoadingDetail = isEditing && detailQuery.isLoading

  function updateIngredient(key: string, patch: Partial<IngredientRow>) {
    setIngredients((prev) => prev.map((row) => (row.key === key ? { ...row, ...patch } : row)))
  }

  function removeIngredient(key: string) {
    // Xóa/thêm dòng làm lệch index -> lỗi cũ (khoá theo "ingredients.<index>.<field>") sẽ
    // trỏ sai dòng nếu giữ lại; xoá để tránh hiển thị nhầm, submit lại sẽ tính lại đúng.
    setErrors({})
    setIngredients((prev) => prev.filter((row) => row.key !== key))
  }

  function updateStep(key: string, instruction: string) {
    setSteps((prev) => prev.map((row) => (row.key === key ? { ...row, instruction } : row)))
  }

  function removeStep(key: string) {
    setSteps((prev) => prev.filter((row) => row.key !== key))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    const candidate: AdminRecipeInput = {
      foodId,
      name,
      description: description || undefined,
      servings,
      sourceUrl: sourceUrl || undefined,
      isActive,
      ingredients: ingredients.map((row) => ({
        foodId: row.foodId,
        quantity: row.quantity,
        unitId: row.unitId,
        role: row.role,
        optional: row.optional,
        rawText: row.rawText || undefined,
        note: row.note || undefined,
      })),
      steps: steps.length
        ? steps.map(({ instruction }) => ({ instruction }))
        : undefined,
    }

    const parsed = adminRecipeSchema.safeParse(candidate)
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        fieldErrors[issue.path.join(".")] = issue.message
      }
      setErrors(fieldErrors)
      toast.error("Vui lòng kiểm tra lại thông tin đã nhập")
      return
    }
    setErrors({})

    const payload: AdminRecipeRequest = {
      foodId: parsed.data.foodId,
      name: parsed.data.name,
      description: parsed.data.description || undefined,
      servings: parsed.data.servings,
      sourceUrl: parsed.data.sourceUrl || undefined,
      isActive: parsed.data.isActive,
      ingredients: parsed.data.ingredients.map((ing) => ({
        foodId: ing.foodId,
        quantity: ing.quantity,
        unitId: ing.unitId,
        rawText: ing.rawText || undefined,
        role: ing.role,
        note: ing.note || undefined,
        optional: ing.optional,
      })),
      steps: parsed.data.steps,
    }

    try {
      if (isEditing && editingId) {
        await updateMutation.mutateAsync({ pathParams: { id: editingId }, data: payload })
        toast.success("Cập nhật công thức thành công")
      } else {
        await createMutation.mutateAsync({ data: payload })
        toast.success("Tạo công thức thành công")
      }
      onDone()
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Có lỗi xảy ra, vui lòng thử lại"))
    }
  }

  if (isLoadingDetail) {
    return (
      <div className="space-y-3 py-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </div>
    )
  }

  const unitOptions = unitsQuery.data?.result ?? []

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-1.5">
        <Label>
          Món ăn (food type = DISH) <span className="text-destructive">*</span>
        </Label>
        <FoodCombobox
          value={foodId || undefined}
          initialLabel={foodLabel}
          filterTypes={["DISH"]}
          placeholder="Tìm món ăn..."
          onChange={(id, food?: AdminFoodSummary) => {
            setFoodId(id)
            setFoodLabel(food?.name ?? "")
          }}
        />
        {errors.foodId && <p className="text-xs text-destructive">{errors.foodId}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="recipe-name">
            Tên công thức <span className="text-destructive">*</span>
          </Label>
          <Input
            id="recipe-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="servings">
            Khẩu phần <span className="text-destructive">*</span>
          </Label>
          <Input
            id="servings"
            type="number"
            min={1}
            max={1000}
            value={servings}
            onChange={(e) => setServings(Number(e.target.value) || 0)}
            aria-invalid={Boolean(errors.servings)}
          />
          {errors.servings && <p className="text-xs text-destructive">{errors.servings}</p>}
        </div>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="recipe-description">Mô tả</Label>
        <Textarea
          id="recipe-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="sourceUrl">Nguồn tham khảo (URL)</Label>
        <Input id="sourceUrl" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} />
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <Label>
            Nguyên liệu <span className="text-destructive">*</span>
          </Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIngredients((prev) => [...prev, newIngredientRow()])}
          >
            <PlusIcon />
            Thêm nguyên liệu
          </Button>
        </div>

        {ingredients.length === 0 ? (
          <EmptyState title="Chưa có nguyên liệu" description="Cần ít nhất 1 nguyên liệu để lưu công thức." />
        ) : (
          <div className="space-y-2">
            {ingredients.map((row, idx) => {
              const foodError = errors[`ingredients.${idx}.foodId`]
              const unitError = errors[`ingredients.${idx}.unitId`]
              const quantityError = errors[`ingredients.${idx}.quantity`]
              const hasRowError = Boolean(foodError || unitError || quantityError)
              return (
              <div
                key={row.key}
                className={cn(
                  "grid grid-cols-12 items-end gap-2 rounded-lg border p-2.5",
                  hasRowError ? "border-destructive" : "border-border",
                )}
              >
                <div className="col-span-4 grid gap-1">
                  <Label className="text-xs">Nguyên liệu / gia vị</Label>
                  <FoodCombobox
                    value={row.foodId || undefined}
                    initialLabel={row.foodLabel}
                    filterTypes={["INGREDIENT", "SEASONING"]}
                    placeholder="Tìm nguyên liệu..."
                    onChange={(id, food?: AdminFoodSummary) =>
                      updateIngredient(row.key, { foodId: id, foodLabel: food?.name })
                    }
                  />
                  {foodError && <p className="text-xs text-destructive">{foodError}</p>}
                </div>
                <div className="col-span-2 grid gap-1">
                  <Label className="text-xs">Số lượng</Label>
                  <Input
                    type="number"
                    min={0}
                    step="any"
                    value={row.quantity}
                    onChange={(e) => updateIngredient(row.key, { quantity: Number(e.target.value) || 0 })}
                    aria-invalid={Boolean(quantityError)}
                  />
                  {quantityError && <p className="text-xs text-destructive">{quantityError}</p>}
                </div>
                <div className="col-span-2 grid gap-1">
                  <Label className="text-xs">Đơn vị</Label>
                  <Select
                    value={row.unitId || undefined}
                    onValueChange={(value) => updateIngredient(row.key, { unitId: value })}
                  >
                    <SelectTrigger aria-invalid={Boolean(unitError)}><SelectValue placeholder="Chọn..." /></SelectTrigger>
                    <SelectContent>
                      {unitOptions.map((u) => (
                        <SelectItem key={u.id} value={u.id}>{u.symbol}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {unitError && <p className="text-xs text-destructive">{unitError}</p>}
                </div>
                <div className="col-span-2 grid gap-1">
                  <Label className="text-xs">Vai trò</Label>
                  <Select
                    value={row.role ?? "NONE"}
                    onValueChange={(value) =>
                      updateIngredient(row.key, { role: value === "NONE" ? undefined : (value as IngredientRole) })
                    }
                  >
                    <SelectTrigger><SelectValue placeholder="Không rõ" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NONE">Không rõ</SelectItem>
                      {INGREDIENT_ROLES.map((role) => (
                        <SelectItem key={role} value={role}>{ROLE_LABEL[role]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-1 flex items-center justify-center gap-1">
                  <Switch
                    checked={row.optional}
                    onCheckedChange={(checked) => updateIngredient(row.key, { optional: checked })}
                    aria-label="Tùy chọn (không bắt buộc)"
                  />
                </div>
                <div className="col-span-1 flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Xóa nguyên liệu"
                    onClick={() => removeIngredient(row.key)}
                  >
                    <Trash2Icon className="text-destructive" />
                  </Button>
                </div>
                <div className="col-span-12 grid grid-cols-2 gap-2">
                  <Input
                    placeholder="Ghi chú (tùy chọn)"
                    value={row.note}
                    onChange={(e) => updateIngredient(row.key, { note: e.target.value })}
                  />
                  <Input
                    placeholder="Văn bản gốc (rawText, tùy chọn)"
                    value={row.rawText}
                    onChange={(e) => updateIngredient(row.key, { rawText: e.target.value })}
                  />
                </div>
              </div>
              )
            })}
          </div>
        )}
        {errors.ingredients && <p className="text-xs text-destructive">{errors.ingredients}</p>}
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <Label>Các bước thực hiện</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSteps((prev) => [...prev, newStepRow()])}
          >
            <PlusIcon />
            Thêm bước
          </Button>
        </div>
        {steps.length > 0 && (
          <div className="space-y-2">
            {steps.map((step, index) => (
              <div key={step.key} className="flex gap-2">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border text-sm font-medium text-muted-foreground">
                  {index + 1}
                </div>
                <Textarea
                  value={step.instruction}
                  onChange={(e) => updateStep(step.key, e.target.value)}
                  rows={2}
                  placeholder={`Nội dung bước ${index + 1}`}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Xóa bước"
                  onClick={() => removeStep(step.key)}
                >
                  <Trash2Icon className="text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
        <div>
          <Label htmlFor="recipe-isActive">Đang hoạt động</Label>
          <p className="text-xs text-muted-foreground">
            Chỉ công thức đang hoạt động mới hiển thị cho người dùng.
          </p>
        </div>
        <Switch id="recipe-isActive" checked={isActive} onCheckedChange={setIsActive} />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Hủy
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Đang lưu..." : isEditing ? "Lưu thay đổi" : "Tạo mới"}
        </Button>
      </DialogFooter>
    </form>
  )
}
