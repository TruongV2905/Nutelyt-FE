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
import { Skeleton } from "@/components/ui/skeleton"
import { getApiErrorMessage } from "@/hooks/userAPI"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EmptyState } from "@/components/common/DataState"
import { cn } from "cn"
import { foodNutrientsSchema } from "@/schemas/nutrition.schema"
import type { FoodNutrientFactInput } from "@/types/nutrition.type"
import { useAdminFoodDetail, useReplaceFoodNutrients } from "@/features/admin-foods/adminFoods.resource"
import { useAdminNutrients, useAdminUnits } from "@/features/admin-nutrition/adminNutrition.resource"

interface FoodNutrientsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  foodId: string | null
}

export function FoodNutrientsDialog({ open, onOpenChange, foodId }: FoodNutrientsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Dữ liệu dinh dưỡng</DialogTitle>
          <DialogDescription>
            Thay thế toàn bộ nutrient facts của thực phẩm — lưu là ghi đè toàn bộ danh sách hiện có.
          </DialogDescription>
        </DialogHeader>

        {open && foodId && (
          <FoodNutrientsForm
            key={foodId}
            foodId={foodId}
            onDone={() => onOpenChange(false)}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

interface Row extends FoodNutrientFactInput {
  key: string
}

let rowSeq = 0
function newRow(partial?: Partial<FoodNutrientFactInput>): Row {
  rowSeq += 1
  return {
    key: `row-${rowSeq}`,
    nutrientId: partial?.nutrientId ?? "",
    amount: partial?.amount ?? 0,
    basisQuantity: partial?.basisQuantity ?? 100,
    basisUnitId: partial?.basisUnitId ?? "",
  }
}

interface FoodNutrientsFormProps {
  foodId: string
  onDone: () => void
  onCancel: () => void
}

function FoodNutrientsForm({ foodId, onDone, onCancel }: FoodNutrientsFormProps) {
  const detailQuery = useAdminFoodDetail({ id: foodId })
  const nutrientsQuery = useAdminNutrients()
  const unitsQuery = useAdminUnits()
  const replaceMutation = useReplaceFoodNutrients()

  const [rows, setRows] = useState<Row[]>([])
  const [formError, setFormError] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Dữ liệu detail tải bất đồng bộ — điều chỉnh state ngay trong lúc render (thay vì
  // useEffect) khi tham chiếu response thay đổi, tránh vòng render thừa.
  // Khởi tạo là undefined (không lấy detailQuery.data ngay) để trường hợp query đã có
  // sẵn trong cache (mở lại cùng 1 bản ghi) vẫn kích hoạt đồng bộ state form.
  const [prevDetailData, setPrevDetailData] = useState<typeof detailQuery.data>(undefined)
  if (detailQuery.data !== prevDetailData) {
    setPrevDetailData(detailQuery.data)
    const food = detailQuery.data?.result
    if (food) {
      // Response trả object lồng (basisUnit: UnitItem) khác hẳn shape PUT yêu cầu (basisUnitId: string)
      const initialFacts = (food.nutrients ?? []).map((n) =>
        newRow({
          nutrientId: n.nutrientId,
          amount: n.amount,
          basisQuantity: n.basisQuantity,
          basisUnitId: n.basisUnit?.id ?? "",
        }),
      )
      setRows(initialFacts)
    }
  }

  function addRow() {
    setRows((prev) => [...prev, newRow()])
  }

  function removeRow(key: string) {
    // Xóa dòng làm lệch index -> lỗi cũ (khoá theo "nutrients.<index>.<field>") sẽ trỏ
    // sai dòng nếu giữ lại; xoá để tránh hiển thị nhầm, submit lại sẽ tính lại đúng.
    setErrors({})
    setRows((prev) => prev.filter((r) => r.key !== key))
  }

  function updateRow(key: string, patch: Partial<FoodNutrientFactInput>) {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setFormError(null)
    setErrors({})

    const nutrientIds = rows.map((r) => r.nutrientId).filter(Boolean)
    const hasDuplicate = new Set(nutrientIds).size !== nutrientIds.length
    if (hasDuplicate) {
      const seen = new Set<string>()
      const duplicateErrors: Record<string, string> = {}
      rows.forEach((row, idx) => {
        if (!row.nutrientId) return
        if (seen.has(row.nutrientId)) {
          duplicateErrors[`nutrients.${idx}.nutrientId`] = "Chất dinh dưỡng bị trùng với dòng khác"
        }
        seen.add(row.nutrientId)
      })
      setErrors(duplicateErrors)
      setFormError("Không được chọn trùng chất dinh dưỡng giữa các dòng")
      return
    }

    const payload = {
      nutrients: rows.map((row) => ({
        nutrientId: row.nutrientId,
        amount: row.amount,
        basisQuantity: row.basisQuantity,
        basisUnitId: row.basisUnitId,
      })),
    }
    const parsed = foodNutrientsSchema.safeParse(payload)
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        fieldErrors[issue.path.join(".")] = issue.message
      }
      setErrors(fieldErrors)
      setFormError("Vui lòng kiểm tra lại các dòng có lỗi bên dưới")
      return
    }

    try {
      await replaceMutation.mutateAsync({ pathParams: { foodId }, data: parsed.data })
      toast.success("Cập nhật dinh dưỡng thành công")
      onDone()
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Có lỗi xảy ra, vui lòng thử lại"))
    }
  }

  const isLoading = detailQuery.isLoading || nutrientsQuery.isLoading || unitsQuery.isLoading

  if (isLoading) {
    return (
      <div className="space-y-3 py-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    )
  }

  const foodName = detailQuery.data?.result.name
  const nutrientOptions = nutrientsQuery.data?.result ?? []
  const unitOptions = unitsQuery.data?.result ?? []

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      {foodName && (
        <p className="text-sm text-muted-foreground">
          Thực phẩm: <span className="font-medium text-foreground">{foodName}</span>
        </p>
      )}

      {rows.length === 0 ? (
        <EmptyState
          title="Chưa có dữ liệu dinh dưỡng"
          description="Bấm “Thêm dòng” để khai báo hàm lượng chất dinh dưỡng."
        />
      ) : (
        <div className="space-y-2">
          {rows.map((row, idx) => {
            const nutrientError = errors[`nutrients.${idx}.nutrientId`]
            const amountError = errors[`nutrients.${idx}.amount`]
            const basisQuantityError = errors[`nutrients.${idx}.basisQuantity`]
            const unitError = errors[`nutrients.${idx}.basisUnitId`]
            const hasRowError = Boolean(nutrientError || amountError || basisQuantityError || unitError)
            return (
            <div
              key={row.key}
              className={cn(
                "grid grid-cols-12 items-end gap-2 rounded-lg border p-2.5",
                hasRowError ? "border-destructive" : "border-border",
              )}
            >
              <div className="col-span-4 grid gap-1">
                <Label className="text-xs">Chất dinh dưỡng</Label>
                <Select
                  value={row.nutrientId || undefined}
                  onValueChange={(value) => updateRow(row.key, { nutrientId: value })}
                >
                  <SelectTrigger aria-invalid={Boolean(nutrientError)}><SelectValue placeholder="Chọn..." /></SelectTrigger>
                  <SelectContent>
                    {nutrientOptions.map((n) => (
                      <SelectItem key={n.id} value={n.id}>{n.name} ({n.unit})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {nutrientError && <p className="text-xs text-destructive">{nutrientError}</p>}
              </div>
              <div className="col-span-2 grid gap-1">
                <Label className="text-xs">Hàm lượng</Label>
                <Input
                  type="number"
                  min={0}
                  step="any"
                  value={row.amount}
                  onChange={(e) => updateRow(row.key, { amount: Number(e.target.value) || 0 })}
                  aria-invalid={Boolean(amountError)}
                />
                {amountError && <p className="text-xs text-destructive">{amountError}</p>}
              </div>
              <div className="col-span-2 grid gap-1">
                <Label className="text-xs">Trên mỗi</Label>
                <Input
                  type="number"
                  min={0}
                  step="any"
                  value={row.basisQuantity}
                  onChange={(e) => updateRow(row.key, { basisQuantity: Number(e.target.value) || 0 })}
                  aria-invalid={Boolean(basisQuantityError)}
                />
                {basisQuantityError && <p className="text-xs text-destructive">{basisQuantityError}</p>}
              </div>
              <div className="col-span-3 grid gap-1">
                <Label className="text-xs">Đơn vị cơ sở</Label>
                <Select
                  value={row.basisUnitId || undefined}
                  onValueChange={(value) => updateRow(row.key, { basisUnitId: value })}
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
              <div className="col-span-1 flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Xóa dòng"
                  onClick={() => removeRow(row.key)}
                >
                  <Trash2Icon className="text-destructive" />
                </Button>
              </div>
            </div>
            )
          })}
        </div>
      )}

      <Button type="button" variant="outline" onClick={addRow} className="w-fit">
        <PlusIcon />
        Thêm dòng
      </Button>

      {formError && <p className="text-sm text-destructive">{formError}</p>}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Hủy
        </Button>
        <Button type="submit" disabled={replaceMutation.isPending}>
          {replaceMutation.isPending ? "Đang lưu..." : "Lưu"}
        </Button>
      </DialogFooter>
    </form>
  )
}
