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
import { unitSchema } from "@/schemas/nutrition.schema"
import type { UnitInput } from "@/schemas/nutrition.schema"
import { useCreateAdminUnit } from "@/features/admin-nutrition/adminNutrition.resource"
import { getApiErrorMessage } from "@/hooks/userAPI"

const EMPTY_FORM: UnitInput = { code: "", name: "", symbol: "" }

interface UnitFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function UnitFormDialog({ open, onOpenChange }: UnitFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Thêm đơn vị</DialogTitle>
          <DialogDescription>Đơn vị dùng cho số lượng nguyên liệu và cơ sở chất dinh dưỡng.</DialogDescription>
        </DialogHeader>
        {open && <UnitForm onDone={() => onOpenChange(false)} onCancel={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function UnitForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [values, setValues] = useState<UnitInput>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof UnitInput, string>>>({})
  const createMutation = useCreateAdminUnit()

  function handleChange<K extends keyof UnitInput>(key: K, value: UnitInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    const parsed = unitSchema.safeParse(values)
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof UnitInput, string>> = {}
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof UnitInput
        if (!fieldErrors[field]) fieldErrors[field] = issue.message
      }
      setErrors(fieldErrors)
      return
    }
    setErrors({})

    try {
      await createMutation.mutateAsync({ data: { ...parsed.data, code: parsed.data.code.toUpperCase() } })
      toast.success("Tạo đơn vị thành công")
      onDone()
    } catch (error) {
      const err = error as { response?: { status?: number } }
      if (err.response?.status === 409) {
        setErrors((prev) => ({ ...prev, code: "Mã đã tồn tại" }))
      }
      toast.error(getApiErrorMessage(error, "Có lỗi xảy ra, vui lòng thử lại"))
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-1.5">
        <Label htmlFor="unit-code">
          Mã (code) <span className="text-destructive">*</span>
        </Label>
        <Input
          id="unit-code"
          value={values.code}
          onChange={(e) => handleChange("code", e.target.value.toUpperCase())}
          aria-invalid={Boolean(errors.code)}
          placeholder="VD: GRAM"
        />
        {errors.code && <p className="text-xs text-destructive">{errors.code}</p>}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="unit-name">
          Tên <span className="text-destructive">*</span>
        </Label>
        <Input
          id="unit-name"
          value={values.name}
          onChange={(e) => handleChange("name", e.target.value)}
          aria-invalid={Boolean(errors.name)}
          placeholder="VD: Gram"
        />
        {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="unit-symbol">
          Ký hiệu <span className="text-destructive">*</span>
        </Label>
        <Input
          id="unit-symbol"
          value={values.symbol}
          onChange={(e) => handleChange("symbol", e.target.value)}
          aria-invalid={Boolean(errors.symbol)}
          placeholder="VD: g"
        />
        {errors.symbol && <p className="text-xs text-destructive">{errors.symbol}</p>}
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Hủy</Button>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "Đang lưu..." : "Tạo mới"}
        </Button>
      </DialogFooter>
    </form>
  )
}
