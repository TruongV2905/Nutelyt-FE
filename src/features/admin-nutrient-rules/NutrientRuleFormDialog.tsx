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
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getApiErrorMessage } from "@/hooks/userAPI"
import { nutrientRuleSchema, RULE_COMPARISONS } from "@/schemas/nutrition.schema"
import type { NutrientRuleInput } from "@/schemas/nutrition.schema"
import type { NutrientRuleRequest, NutrientRuleResponse } from "@/types/nutrition.type"
import {
  useAdminNutrientRuleDetail,
  useCreateAdminNutrientRule,
  useUpdateAdminNutrientRule,
} from "@/features/admin-nutrient-rules/adminNutrientRules.resource"
import { useAdminNutrients } from "@/features/admin-nutrition/adminNutrition.resource"
import { healthGoalResource, medicalConditionResource } from "@/features/catalog/catalogs.config"

const COMPARISON_LABEL: Record<string, string> = {
  ABOVE: "Vượt ngưỡng (ABOVE)",
  BELOW: "Dưới ngưỡng (BELOW)",
}

const EMPTY_FORM: NutrientRuleInput = {
  code: "",
  nutrientCode: "",
  unit: "",
  comparison: "ABOVE",
  referencePerMeal: 0,
  conditionCodes: [],
  goalCodes: [],
  penalty: 15,
  reference: "",
}

function toFormValues(detail: NutrientRuleResponse): NutrientRuleInput {
  return {
    code: detail.code,
    nutrientCode: detail.nutrientCode,
    unit: detail.unit,
    comparison: detail.comparison,
    referencePerMeal: detail.referencePerMeal,
    conditionCodes: detail.conditionCodes,
    goalCodes: detail.goalCodes,
    penalty: detail.penalty,
    reference: detail.reference,
  }
}

interface NutrientRuleFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingId: string | null
}

export function NutrientRuleFormDialog({ open, onOpenChange, editingId }: NutrientRuleFormDialogProps) {
  const isEditing = Boolean(editingId)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Cập nhật quy tắc dinh dưỡng" : "Thêm quy tắc dinh dưỡng"}</DialogTitle>
          <DialogDescription>
            Dùng để chấm điểm mức độ phù hợp món ăn theo hồ sơ sức khỏe. Mã bệnh lý và mã mục tiêu sức khỏe
            được chọn từ danh mục hiện có.
          </DialogDescription>
        </DialogHeader>

        {open && (
          <NutrientRuleForm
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

interface NutrientRuleFormProps {
  editingId: string | null
  onDone: () => void
  onCancel: () => void
}

function NutrientRuleForm({ editingId, onDone, onCancel }: NutrientRuleFormProps) {
  const isEditing = Boolean(editingId)

  const detailQuery = useAdminNutrientRuleDetail({ id: editingId ?? "" }, { enabled: isEditing })
  const nutrientsQuery = useAdminNutrients()
  const nutrients = nutrientsQuery.data?.result ?? []

  const conditionsQuery = medicalConditionResource.useList({
    page: 0,
    size: 100,
    sortBy: "name",
    direction: "ASC",
  })
  const conditions = conditionsQuery.data?.result.data ?? []

  const goalsQuery = healthGoalResource.useList({
    page: 0,
    size: 100,
    sortBy: "name",
    direction: "ASC",
  })
  const goals = goalsQuery.data?.result.data ?? []

  const [values, setValues] = useState<NutrientRuleInput>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof NutrientRuleInput, string>>>({})
  const [conditionInput, setConditionInput] = useState("")
  const [goalInput, setGoalInput] = useState("")

  // Dữ liệu detail tải bất đồng bộ — đồng bộ vào state form ngay trong lúc render
  // (thay vì useEffect), theo đúng quy ước đã dùng ở FoodFormDialog.
  const [prevDetailData, setPrevDetailData] = useState<typeof detailQuery.data>(undefined)
  if (detailQuery.data !== prevDetailData) {
    setPrevDetailData(detailQuery.data)
    if (isEditing && detailQuery.data?.result) {
      setValues(toFormValues(detailQuery.data.result))
    }
  }

  const createMutation = useCreateAdminNutrientRule()
  const updateMutation = useUpdateAdminNutrientRule()
  const isPending = createMutation.isPending || updateMutation.isPending
  const isLoadingDetail = isEditing && detailQuery.isLoading

  function handleChange<K extends keyof NutrientRuleInput>(key: K, value: NutrientRuleInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function addCode(field: "conditionCodes" | "goalCodes", raw: string, reset: () => void) {
    const trimmed = raw.trim().toUpperCase()
    if (!trimmed) return
    const current = values[field]
    if (current.includes(trimmed)) {
      reset()
      return
    }
    handleChange(field, [...current, trimmed])
    reset()
  }

  function removeCode(field: "conditionCodes" | "goalCodes", code: string) {
    handleChange(field, values[field].filter((c) => c !== code))
  }

  // Đánh giá dinh dưỡng đối chiếu unit tuyệt đối (không quy đổi) — sai đơn vị khiến rule
  // âm thầm không bao giờ áp dụng được (trả UNKNOWN) thay vì báo lỗi, nên cảnh báo sớm ở form.
  const matchedNutrient = nutrients.find(
    (n) => n.code === values.nutrientCode.trim().toUpperCase(),
  )
  const unitMismatch = Boolean(
    matchedNutrient && values.unit.trim() && matchedNutrient.unit !== values.unit.trim(),
  )

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    const parsed = nutrientRuleSchema.safeParse(values)
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof NutrientRuleInput, string>> = {}
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof NutrientRuleInput
        if (!fieldErrors[field]) fieldErrors[field] = issue.message
      }
      setErrors(fieldErrors)
      return
    }
    setErrors({})

    const payload: NutrientRuleRequest = {
      code: parsed.data.code.toUpperCase(),
      nutrientCode: parsed.data.nutrientCode.toUpperCase(),
      unit: parsed.data.unit,
      comparison: parsed.data.comparison,
      referencePerMeal: parsed.data.referencePerMeal,
      conditionCodes: parsed.data.conditionCodes,
      goalCodes: parsed.data.goalCodes,
      penalty: parsed.data.penalty,
      reference: parsed.data.reference,
    }

    try {
      if (isEditing && editingId) {
        await updateMutation.mutateAsync({ pathParams: { id: editingId }, data: payload })
        toast.success("Cập nhật quy tắc thành công")
      } else {
        await createMutation.mutateAsync({ data: payload })
        toast.success("Tạo quy tắc thành công")
      }
      onDone()
    } catch (error) {
      const err = error as { response?: { status?: number } }
      const message = getApiErrorMessage(error, "Có lỗi xảy ra, vui lòng thử lại")
      if (err.response?.status === 409) {
        setErrors((prev) => ({ ...prev, code: "Mã đã tồn tại" }))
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
          <Label htmlFor="rule-code">
            Mã quy tắc <span className="text-destructive">*</span>
          </Label>
          <Input
            id="rule-code"
            value={values.code}
            onChange={(e) => handleChange("code", e.target.value.toUpperCase())}
            aria-invalid={Boolean(errors.code)}
            placeholder="VD: CARDIO_SODIUM_PER_MEAL"
          />
          {errors.code && <p className="text-xs text-destructive">{errors.code}</p>}
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="rule-nutrient-code">
            Mã chất dinh dưỡng <span className="text-destructive">*</span>
          </Label>
          <Input
            id="rule-nutrient-code"
            list="nutrient-code-options"
            value={values.nutrientCode}
            onChange={(e) => handleChange("nutrientCode", e.target.value.toUpperCase())}
            aria-invalid={Boolean(errors.nutrientCode)}
            placeholder="VD: SODIUM"
          />
          <datalist id="nutrient-code-options">
            {nutrients.map((n) => (
              <option key={n.code} value={n.code}>{n.name}</option>
            ))}
          </datalist>
          {errors.nutrientCode && <p className="text-xs text-destructive">{errors.nutrientCode}</p>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="rule-unit">
            Đơn vị <span className="text-destructive">*</span>
          </Label>
          <Input
            id="rule-unit"
            value={values.unit}
            onChange={(e) => handleChange("unit", e.target.value)}
            aria-invalid={Boolean(errors.unit) || unitMismatch}
            placeholder="VD: mg"
          />
          {errors.unit && <p className="text-xs text-destructive">{errors.unit}</p>}
          {!errors.unit && unitMismatch && matchedNutrient && (
            <p className="text-xs text-warning-foreground">
              Chất "{matchedNutrient.code}" đang khai báo đơn vị chuẩn là "{matchedNutrient.unit}". Sai
              đơn vị khiến quy tắc không bao giờ áp dụng được.{" "}
              <button
                type="button"
                className="underline"
                onClick={() => handleChange("unit", matchedNutrient.unit)}
              >
                Dùng "{matchedNutrient.unit}"
              </button>
            </p>
          )}
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="rule-comparison">So sánh</Label>
          <Select
            value={values.comparison}
            onValueChange={(value) => handleChange("comparison", value as NutrientRuleInput["comparison"])}
          >
            <SelectTrigger id="rule-comparison" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RULE_COMPARISONS.map((c) => (
                <SelectItem key={c} value={c}>{COMPARISON_LABEL[c]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="rule-reference-per-meal">
            Mốc tham chiếu / bữa <span className="text-destructive">*</span>
          </Label>
          <Input
            id="rule-reference-per-meal"
            type="number"
            min={0}
            step="0.0001"
            value={values.referencePerMeal}
            onChange={(e) => handleChange("referencePerMeal", Number(e.target.value))}
            aria-invalid={Boolean(errors.referencePerMeal)}
          />
          {errors.referencePerMeal && <p className="text-xs text-destructive">{errors.referencePerMeal}</p>}
        </div>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="rule-penalty">
          Điểm trừ khi vi phạm (0–100) <span className="text-destructive">*</span>
        </Label>
        <Input
          id="rule-penalty"
          type="number"
          min={0}
          max={100}
          value={values.penalty}
          onChange={(e) => handleChange("penalty", Number(e.target.value))}
          aria-invalid={Boolean(errors.penalty)}
          className="max-w-32"
        />
        {errors.penalty && <p className="text-xs text-destructive">{errors.penalty}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <Label>Mã bệnh lý áp dụng</Label>
          <div className="flex min-w-0 gap-2">
            <Select value={conditionInput} onValueChange={setConditionInput}>
              <SelectTrigger className="w-full min-w-0 overflow-hidden [&>span]:truncate">
                <SelectValue placeholder={conditionsQuery.isLoading ? "Đang tải..." : "Chọn bệnh lý"} />
              </SelectTrigger>
              <SelectContent>
                {conditions
                  .filter((c) => c.isActive && !values.conditionCodes.includes(c.code))
                  .map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      {c.name} ({c.code})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              className="shrink-0"
              disabled={!conditionInput}
              onClick={() => addCode("conditionCodes", conditionInput, () => setConditionInput(""))}
            >
              Thêm
            </Button>
          </div>
          {values.conditionCodes.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {values.conditionCodes.map((code) => (
                <Badge key={code} variant="secondary" className="gap-1 pr-1">
                  {code}
                  <button
                    type="button"
                    onClick={() => removeCode("conditionCodes", code)}
                    aria-label={`Xóa mã ${code}`}
                    className="rounded-full hover:bg-black/10"
                  >
                    <XIcon className="size-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
          {conditionsQuery.isError ? (
            <p className="text-xs text-destructive">Không tải được danh mục bệnh lý, vui lòng thử lại.</p>
          ) : (
            <p className="text-xs text-muted-foreground">Để trống = áp dụng chung cho mọi bệnh lý.</p>
          )}
        </div>

        <div className="grid gap-1.5">
          <Label>Mã mục tiêu sức khỏe áp dụng</Label>
          <div className="flex min-w-0 gap-2">
            <Select value={goalInput} onValueChange={setGoalInput}>
              <SelectTrigger className="w-full min-w-0 overflow-hidden [&>span]:truncate">
                <SelectValue placeholder={goalsQuery.isLoading ? "Đang tải..." : "Chọn mục tiêu"} />
              </SelectTrigger>
              <SelectContent>
                {goals
                  .filter((g) => g.isActive && !values.goalCodes.includes(g.code))
                  .map((g) => (
                    <SelectItem key={g.code} value={g.code}>
                      {g.name} ({g.code})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              className="shrink-0"
              disabled={!goalInput}
              onClick={() => addCode("goalCodes", goalInput, () => setGoalInput(""))}
            >
              Thêm
            </Button>
          </div>
          {values.goalCodes.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {values.goalCodes.map((code) => (
                <Badge key={code} variant="secondary" className="gap-1 pr-1">
                  {code}
                  <button
                    type="button"
                    onClick={() => removeCode("goalCodes", code)}
                    aria-label={`Xóa mã ${code}`}
                    className="rounded-full hover:bg-black/10"
                  >
                    <XIcon className="size-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
          {goalsQuery.isError ? (
            <p className="text-xs text-destructive">Không tải được danh mục mục tiêu, vui lòng thử lại.</p>
          ) : (
            <p className="text-xs text-muted-foreground">Để trống = áp dụng chung cho mọi mục tiêu.</p>
          )}
        </div>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="rule-reference">
          Ghi chú tham chiếu <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="rule-reference"
          value={values.reference}
          onChange={(e) => handleChange("reference", e.target.value)}
          aria-invalid={Boolean(errors.reference)}
          rows={3}
          placeholder="VD: Mốc tham chiếu sản phẩm theo bữa; không thay thế tư vấn y khoa"
        />
        {errors.reference && <p className="text-xs text-destructive">{errors.reference}</p>}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Hủy</Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Đang lưu..." : isEditing ? "Lưu thay đổi" : "Tạo mới"}
        </Button>
      </DialogFooter>
    </form>
  )
}
