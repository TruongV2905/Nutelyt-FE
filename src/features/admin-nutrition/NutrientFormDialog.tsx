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
import { CORE_NUTRIENT_UNITS, nutrientSchema } from "@/schemas/nutrition.schema"
import type { NutrientInput } from "@/schemas/nutrition.schema"
import { useCreateAdminNutrient } from "@/features/admin-nutrition/adminNutrition.resource"
import { getApiErrorMessage } from "@/hooks/userAPI"

const EMPTY_FORM: NutrientInput = { code: "", name: "", unit: "", description: "" }

interface NutrientFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function NutrientFormDialog({ open, onOpenChange }: NutrientFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Thêm chất dinh dưỡng</DialogTitle>
          <DialogDescription>Định nghĩa chất dinh dưỡng dùng để khai báo nutrient facts của thực phẩm.</DialogDescription>
        </DialogHeader>
        {open && <NutrientForm onDone={() => onOpenChange(false)} onCancel={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function NutrientForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [values, setValues] = useState<NutrientInput>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof NutrientInput, string>>>({})
  const createMutation = useCreateAdminNutrient()

  const coreUnit = CORE_NUTRIENT_UNITS[values.code.toUpperCase()]

  function handleChange<K extends keyof NutrientInput>(key: K, value: NutrientInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function handleCodeChange(raw: string) {
    const code = raw.toUpperCase()
    const nextUnit = CORE_NUTRIENT_UNITS[code]
    setValues((prev) => ({ ...prev, code, unit: nextUnit ?? prev.unit }))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    const parsed = nutrientSchema.safeParse(values)
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof NutrientInput, string>> = {}
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof NutrientInput
        if (!fieldErrors[field]) fieldErrors[field] = issue.message
      }
      setErrors(fieldErrors)
      return
    }
    setErrors({})

    try {
      await createMutation.mutateAsync({
        data: { ...parsed.data, description: parsed.data.description || undefined },
      })
      toast.success("Tạo chất dinh dưỡng thành công")
      onDone()
    } catch (error) {
      const err = error as { response?: { status?: number; data?: { message?: string } } }
      if (err.response?.status === 409) {
        setErrors((prev) => ({ ...prev, code: "Mã đã tồn tại" }))
      } else if (err.response?.data?.message?.toLowerCase().includes("unit must be")) {
        setErrors((prev) => ({ ...prev, unit: err.response?.data?.message }))
      }
      toast.error(getApiErrorMessage(error, "Có lỗi xảy ra, vui lòng thử lại"))
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-1.5">
        <Label htmlFor="nutrient-code">
          Mã (code) <span className="text-destructive">*</span>
        </Label>
        <Input
          id="nutrient-code"
          value={values.code}
          onChange={(e) => handleCodeChange(e.target.value)}
          aria-invalid={Boolean(errors.code)}
          placeholder="VD: PROTEIN"
        />
        {errors.code && <p className="text-xs text-destructive">{errors.code}</p>}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="nutrient-name">
          Tên <span className="text-destructive">*</span>
        </Label>
        <Input
          id="nutrient-name"
          value={values.name}
          onChange={(e) => handleChange("name", e.target.value)}
          aria-invalid={Boolean(errors.name)}
          placeholder="VD: Đạm"
        />
        {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="nutrient-unit">
          Đơn vị chuẩn <span className="text-destructive">*</span>
        </Label>
        <Input
          id="nutrient-unit"
          value={values.unit}
          onChange={(e) => handleChange("unit", e.target.value)}
          aria-invalid={Boolean(errors.unit)}
          disabled={Boolean(coreUnit)}
          placeholder="VD: g"
        />
        {coreUnit && (
          <p className="text-xs text-muted-foreground">
            Mã “{values.code}” là chất dinh dưỡng lõi, bắt buộc đơn vị “{coreUnit}”.
          </p>
        )}
        {errors.unit && <p className="text-xs text-destructive">{errors.unit}</p>}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="nutrient-description">Mô tả</Label>
        <Textarea
          id="nutrient-description"
          value={values.description}
          onChange={(e) => handleChange("description", e.target.value)}
          rows={2}
        />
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
