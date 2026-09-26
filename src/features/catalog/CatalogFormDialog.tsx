import { useState } from "react"
import { toast } from "react-toastify"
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
import { getApiErrorMessage } from "@/hooks/userAPI"
import { catalogItemSchema } from "@/schemas/catalogItem.schema"
import type { CatalogItemInput } from "@/schemas/catalogItem.schema"
import type { CatalogItem, CatalogItemRequest } from "@/types/catalog.type"
import type { CatalogResource } from "@/features/catalog/catalogResource"

const EMPTY_FORM: CatalogItemInput = {
  code: "",
  name: "",
  description: "",
  iconName: "",
  iconFamily: "",
  displayOrder: undefined,
  color: "",
  isActive: true,
}

function toFormValues(item: CatalogItem): CatalogItemInput {
  return {
    code: item.code,
    name: item.name,
    description: item.description ?? "",
    iconName: item.iconName ?? "",
    iconFamily: item.iconFamily ?? "",
    displayOrder: item.displayOrder,
    color: item.color ?? "",
    isActive: item.isActive,
  }
}

interface CatalogFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  resource: CatalogResource
  editingItem: CatalogItem | null
}

export function CatalogFormDialog({
  open,
  onOpenChange,
  resource,
  editingItem,
}: CatalogFormDialogProps) {
  const isEditing = Boolean(editingItem)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Cập nhật mục" : "Tạo mục mới"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Chỉnh sửa thông tin của mục trong danh mục."
              : "Điền thông tin để thêm một mục mới vào danh mục."}
          </DialogDescription>
        </DialogHeader>

        {open && (
          <CatalogItemForm
            key={editingItem?.id ?? "create"}
            resource={resource}
            editingItem={editingItem}
            onDone={() => onOpenChange(false)}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

interface CatalogItemFormProps {
  resource: CatalogResource
  editingItem: CatalogItem | null
  onDone: () => void
  onCancel: () => void
}

function CatalogItemForm({ resource, editingItem, onDone, onCancel }: CatalogItemFormProps) {
  const [values, setValues] = useState<CatalogItemInput>(() =>
    editingItem ? toFormValues(editingItem) : EMPTY_FORM,
  )
  const [errors, setErrors] = useState<Partial<Record<keyof CatalogItemInput, string>>>({})

  const createMutation = resource.useCreate()
  const updateMutation = resource.useUpdate()
  const isEditing = Boolean(editingItem)
  const isPending = createMutation.isPending || updateMutation.isPending

  function handleChange<K extends keyof CatalogItemInput>(key: K, value: CatalogItemInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    const parsed = catalogItemSchema.safeParse(values)
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof CatalogItemInput, string>> = {}
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof CatalogItemInput
        if (!fieldErrors[field]) fieldErrors[field] = issue.message
      }
      setErrors(fieldErrors)
      return
    }

    const payload: CatalogItemRequest = {
      code: parsed.data.code,
      name: parsed.data.name,
      description: parsed.data.description || undefined,
      iconName: parsed.data.iconName || undefined,
      iconFamily: parsed.data.iconFamily || undefined,
      displayOrder: Number.isFinite(parsed.data.displayOrder)
        ? parsed.data.displayOrder
        : undefined,
      color: parsed.data.color || undefined,
      isActive: parsed.data.isActive,
    }

    try {
      if (isEditing && editingItem) {
        await updateMutation.mutateAsync({ pathParams: { id: editingItem.id }, data: payload })
        toast.success("Cập nhật thành công")
      } else {
        await createMutation.mutateAsync({ data: payload })
        toast.success("Tạo mới thành công")
      }
      onDone()
    } catch (error) {
      const err = error as { response?: { status?: number } }
      if (err.response?.status === 409) {
        setErrors((prev) => ({ ...prev, code: "Mã đã tồn tại trong danh mục" }))
      }
      toast.error(getApiErrorMessage(error, "Có lỗi xảy ra, vui lòng thử lại"))
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="code">
                Mã (code) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="code"
                value={values.code}
                onChange={(e) => handleChange("code", e.target.value)}
                aria-invalid={Boolean(errors.code)}
                disabled={isEditing}
                placeholder="VD: VEGETARIAN"
              />
              {errors.code && <p className="text-xs text-destructive">{errors.code}</p>}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="name">
                Tên <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={values.name}
                onChange={(e) => handleChange("name", e.target.value)}
                aria-invalid={Boolean(errors.name)}
                placeholder="VD: Ăn chay"
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="description">Mô tả</Label>
            <Textarea
              id="description"
              value={values.description}
              onChange={(e) => handleChange("description", e.target.value)}
              aria-invalid={Boolean(errors.description)}
              rows={3}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="iconName">Icon name</Label>
              <Input
                id="iconName"
                value={values.iconName}
                onChange={(e) => handleChange("iconName", e.target.value)}
                placeholder="VD: leaf"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="iconFamily">Icon family</Label>
              <Input
                id="iconFamily"
                value={values.iconFamily}
                onChange={(e) => handleChange("iconFamily", e.target.value)}
                placeholder="VD: Ionicons"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="displayOrder">Thứ tự hiển thị</Label>
              <Input
                id="displayOrder"
                type="number"
                min={0}
                value={values.displayOrder ?? ""}
                onChange={(e) =>
                  handleChange(
                    "displayOrder",
                    e.target.value === "" ? undefined : Number(e.target.value),
                  )
                }
                aria-invalid={Boolean(errors.displayOrder)}
              />
              {errors.displayOrder && (
                <p className="text-xs text-destructive">{errors.displayOrder}</p>
              )}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="color">Màu sắc</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Chọn màu"
                  value={/^#[0-9A-Fa-f]{6}$/.test(values.color ?? "") ? values.color : "#27AE60"}
                  onChange={(e) => handleChange("color", e.target.value)}
                  className="size-8 shrink-0 cursor-pointer rounded-md border border-input bg-transparent p-0.5"
                />
                <Input
                  id="color"
                  value={values.color}
                  onChange={(e) => handleChange("color", e.target.value)}
                  aria-invalid={Boolean(errors.color)}
                  placeholder="#22C55E"
                />
              </div>
              {errors.color && <p className="text-xs text-destructive">{errors.color}</p>}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
            <div>
              <Label htmlFor="isActive">Đang hoạt động</Label>
              <p className="text-xs text-muted-foreground">
                Chỉ mục đang hoạt động mới hiển thị cho người dùng lựa chọn.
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
