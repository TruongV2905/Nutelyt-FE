import { useState } from "react"
import { toast } from "react-toastify"
import { XIcon } from "lucide-react"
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
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { getApiErrorMessage } from "@/hooks/userAPI"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ImageUploadField } from "@/components/common/ImageUploadField"
import { adminFoodSchema, FOOD_TYPES } from "@/schemas/food.schema"
import type { AdminFoodInput } from "@/schemas/food.schema"
import { FOOD_TYPE_LABEL } from "@/features/admin-foods/foodType.constants"
import type { AdminFoodDetail, AdminFoodRequest } from "@/types/food.type"
import {
  useAdminFoodDetail,
  useCreateAdminFood,
  useUpdateAdminFood,
} from "@/features/admin-foods/adminFoods.resource"
import { useActiveAllergies, useActiveDiets } from "@/features/admin-foods/catalogOptions.resource"

const EMPTY_FORM: AdminFoodInput = {
  name: "",
  type: "DISH",
  category: "",
  description: "",
  imageUrl: "",
  barcode: "",
  brand: "",
  aliases: [],
  safetyReviewed: false,
  allergyIds: [],
  incompatibleDietCodes: [],
  isActive: true,
}

function toFormValues(detail: AdminFoodDetail): AdminFoodInput {
  return {
    name: detail.name,
    type: detail.type,
    category: detail.category ?? "",
    description: detail.description ?? "",
    imageUrl: detail.imageUrl ?? "",
    barcode: detail.barcode ?? "",
    brand: detail.brand ?? "",
    aliases: detail.aliases ?? [],
    safetyReviewed: detail.safetyReviewed ?? false,
    allergyIds: detail.allergyIds ?? [],
    incompatibleDietCodes: detail.incompatibleDietCodes ?? [],
    isActive: detail.isActive,
  }
}

interface FoodFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingId: string | null
}

export function FoodFormDialog({ open, onOpenChange, editingId }: FoodFormDialogProps) {
  const isEditing = Boolean(editingId)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Cập nhật thực phẩm" : "Thêm thực phẩm mới"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Chỉnh sửa metadata, bí danh và dữ liệu an toàn của thực phẩm."
              : "Điền thông tin để thêm một thực phẩm mới vào catalog."}
          </DialogDescription>
        </DialogHeader>

        {open && (
          <FoodForm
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

interface FoodFormProps {
  editingId: string | null
  onDone: () => void
  onCancel: () => void
}

function FoodForm({ editingId, onDone, onCancel }: FoodFormProps) {
  const isEditing = Boolean(editingId)

  // Quy tắc bắt buộc: dialog Sửa tự fetch chi tiết qua editingId, không nhận dữ liệu rút gọn từ dòng bảng
  // (AdminFoodSummary thiếu description/barcode/aliases/allergyIds/incompatibleDietCodes).
  const detailQuery = useAdminFoodDetail({ id: editingId ?? "" }, { enabled: isEditing })
  const allergiesQuery = useActiveAllergies()
  const dietsQuery = useActiveDiets()

  const [values, setValues] = useState<AdminFoodInput>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof AdminFoodInput, string>>>({})
  const [aliasInput, setAliasInput] = useState("")

  // Dữ liệu detail tải bất đồng bộ — điều chỉnh state ngay trong lúc render (thay vì
  // useEffect) khi tham chiếu response thay đổi, tránh vòng render thừa.
  // Khởi tạo là undefined (không lấy detailQuery.data ngay) để trường hợp query đã có
  // sẵn trong cache (mở lại cùng 1 bản ghi) vẫn kích hoạt đồng bộ state form.
  const [prevDetailData, setPrevDetailData] = useState<typeof detailQuery.data>(undefined)
  if (detailQuery.data !== prevDetailData) {
    setPrevDetailData(detailQuery.data)
    if (isEditing && detailQuery.data?.result) {
      setValues(toFormValues(detailQuery.data.result))
    }
  }

  const createMutation = useCreateAdminFood()
  const updateMutation = useUpdateAdminFood()
  const isPending = createMutation.isPending || updateMutation.isPending
  const isLoadingDetail = isEditing && detailQuery.isLoading

  function handleChange<K extends keyof AdminFoodInput>(key: K, value: AdminFoodInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function addAlias() {
    const trimmed = aliasInput.trim()
    if (!trimmed) return
    const current = values.aliases ?? []
    if (current.some((a) => a.toLowerCase() === trimmed.toLowerCase())) {
      setAliasInput("")
      return
    }
    handleChange("aliases", [...current, trimmed])
    setAliasInput("")
  }

  function removeAlias(alias: string) {
    handleChange("aliases", (values.aliases ?? []).filter((a) => a !== alias))
  }

  function toggleAllergy(id: string) {
    const current = values.allergyIds ?? []
    handleChange(
      "allergyIds",
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    )
  }

  function toggleDietCode(code: string) {
    const current = values.incompatibleDietCodes ?? []
    handleChange(
      "incompatibleDietCodes",
      current.includes(code) ? current.filter((x) => x !== code) : [...current, code],
    )
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    const parsed = adminFoodSchema.safeParse(values)
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof AdminFoodInput, string>> = {}
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof AdminFoodInput
        if (!fieldErrors[field]) fieldErrors[field] = issue.message
      }
      setErrors(fieldErrors)
      return
    }
    setErrors({})

    const payload: AdminFoodRequest = {
      name: parsed.data.name,
      type: parsed.data.type,
      category: parsed.data.category || undefined,
      description: parsed.data.description || undefined,
      imageUrl: parsed.data.imageUrl || undefined,
      barcode: parsed.data.barcode || undefined,
      brand: parsed.data.brand || undefined,
      aliases: parsed.data.aliases?.length ? parsed.data.aliases : undefined,
      safetyReviewed: parsed.data.safetyReviewed,
      allergyIds: parsed.data.allergyIds?.length ? parsed.data.allergyIds : undefined,
      incompatibleDietCodes: parsed.data.incompatibleDietCodes?.length
        ? parsed.data.incompatibleDietCodes
        : undefined,
      isActive: parsed.data.isActive,
    }

    try {
      if (isEditing && editingId) {
        await updateMutation.mutateAsync({ pathParams: { id: editingId }, data: payload })
        toast.success("Cập nhật thực phẩm thành công")
      } else {
        await createMutation.mutateAsync({ data: payload })
        toast.success("Tạo thực phẩm thành công")
      }
      onDone()
    } catch (error) {
      const err = error as { response?: { status?: number } }
      const message = getApiErrorMessage(error, "Có lỗi xảy ra, vui lòng thử lại")
      if (err.response?.status === 409 && message.toLowerCase().includes("barcode")) {
        setErrors((prev) => ({ ...prev, barcode: "Barcode đã tồn tại ở thực phẩm khác đang hoạt động" }))
      }
      toast.error(message)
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

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="name">
            Tên <span className="text-destructive">*</span>
          </Label>
          <Input
            id="name"
            value={values.name}
            onChange={(e) => handleChange("name", e.target.value)}
            aria-invalid={Boolean(errors.name)}
            placeholder="VD: Ức gà"
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="type">
            Loại <span className="text-destructive">*</span>
          </Label>
          <Select value={values.type} onValueChange={(value) => handleChange("type", value as AdminFoodInput["type"])}>
            <SelectTrigger id="type" aria-invalid={Boolean(errors.type)}>
              <SelectValue placeholder="Chọn loại" />
            </SelectTrigger>
            <SelectContent>
              {FOOD_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{FOOD_TYPE_LABEL[t]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.type && <p className="text-xs text-destructive">{errors.type}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="category">Danh mục</Label>
          <Input
            id="category"
            value={values.category}
            onChange={(e) => handleChange("category", e.target.value)}
            placeholder="VD: Thịt & hải sản"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="brand">Thương hiệu</Label>
          <Input
            id="brand"
            value={values.brand}
            onChange={(e) => handleChange("brand", e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="description">Mô tả</Label>
        <Textarea
          id="description"
          value={values.description}
          onChange={(e) => handleChange("description", e.target.value)}
          rows={3}
        />
      </div>

      <div className="grid gap-1.5">
        <Label>Hình ảnh</Label>
        <ImageUploadField
          value={values.imageUrl}
          onChange={(url) => handleChange("imageUrl", url)}
          folder="foods"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="barcode">Barcode</Label>
          <Input
            id="barcode"
            value={values.barcode}
            onChange={(e) => handleChange("barcode", e.target.value)}
            aria-invalid={Boolean(errors.barcode)}
          />
          {errors.barcode && <p className="text-xs text-destructive">{errors.barcode}</p>}
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
          <div>
            <Label htmlFor="safetyReviewed">Đã kiểm duyệt an toàn</Label>
          </div>
          <Switch
            id="safetyReviewed"
            checked={values.safetyReviewed}
            onCheckedChange={(checked) => handleChange("safetyReviewed", checked)}
          />
        </div>
      </div>

      <div className="grid gap-1.5">
        <Label>Bí danh (aliases)</Label>
        <div className="flex gap-2">
          <Input
            value={aliasInput}
            onChange={(e) => setAliasInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                addAlias()
              }
            }}
            placeholder="Nhập bí danh rồi nhấn Enter"
          />
          <Button type="button" variant="outline" onClick={addAlias}>Thêm</Button>
        </div>
        {values.aliases && values.aliases.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {values.aliases.map((alias) => (
              <Badge key={alias} variant="secondary" className="gap-1 pr-1">
                {alias}
                <button
                  type="button"
                  onClick={() => removeAlias(alias)}
                  aria-label={`Xóa bí danh ${alias}`}
                  className="rounded-full hover:bg-black/10"
                >
                  <XIcon className="size-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-1.5">
        <Label>Dị ứng liên quan</Label>
        {allergiesQuery.isLoading ? (
          <Skeleton className="h-8 w-full" />
        ) : (allergiesQuery.data?.result ?? []).length === 0 ? (
          <p className="text-xs text-muted-foreground">Chưa có dị ứng nào đang hoạt động trong catalog.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {(allergiesQuery.data?.result ?? []).map((allergy) => {
              const selected = (values.allergyIds ?? []).includes(allergy.id)
              return (
                <Badge
                  key={allergy.id}
                  asChild
                  variant={selected ? "default" : "outline"}
                  className="cursor-pointer select-none"
                >
                  <button type="button" onClick={() => toggleAllergy(allergy.id)}>
                    {allergy.name}
                  </button>
                </Badge>
              )
            })}
          </div>
        )}
      </div>

      <div className="grid gap-1.5">
        <Label>Không phù hợp với chế độ ăn</Label>
        {dietsQuery.isLoading ? (
          <Skeleton className="h-8 w-full" />
        ) : (dietsQuery.data?.result ?? []).length === 0 ? (
          <p className="text-xs text-muted-foreground">Chưa có chế độ ăn nào đang hoạt động trong catalog.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {(dietsQuery.data?.result ?? []).map((diet) => {
              const selected = (values.incompatibleDietCodes ?? []).includes(diet.code)
              return (
                <Badge
                  key={diet.code}
                  asChild
                  variant={selected ? "default" : "outline"}
                  className="cursor-pointer select-none"
                >
                  <button type="button" onClick={() => toggleDietCode(diet.code)}>
                    {diet.name}
                  </button>
                </Badge>
              )
            })}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
        <div>
          <Label htmlFor="isActive">Đang cung cấp</Label>
          <p className="text-xs text-muted-foreground">
            Chỉ thực phẩm đang cung cấp mới hiển thị cho người dùng lựa chọn.
          </p>
        </div>
        <Switch
          id="isActive"
          checked={values.isActive}
          onCheckedChange={(checked) => handleChange("isActive", checked)}
        />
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
