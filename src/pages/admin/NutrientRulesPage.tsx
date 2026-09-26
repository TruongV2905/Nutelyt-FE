import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import { PencilIcon, PlusIcon, Trash2Icon, UploadIcon } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"
import { DataTablePagination } from "@/components/common/DataTablePagination"
import { EmptyState, ErrorState } from "@/components/common/DataState"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { ExcelImportDialog } from "@/components/common/ExcelImportDialog"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  useAdminNutrientRules,
  useDeleteAdminNutrientRule,
  useImportAdminNutrientRules,
} from "@/features/admin-nutrient-rules/adminNutrientRules.resource"
import { NutrientRuleFormDialog } from "@/features/admin-nutrient-rules/NutrientRuleFormDialog"
import type { NutrientRuleResponse, NutrientRuleSearchParams } from "@/types/nutrition.type"

const PAGE_SIZE = 10

const SORT_OPTIONS: { value: NonNullable<NutrientRuleSearchParams["sortBy"]>; label: string }[] = [
  { value: "code", label: "Mã quy tắc" },
  { value: "nutrientCode", label: "Mã chất dinh dưỡng" },
  { value: "unit", label: "Đơn vị" },
  { value: "comparison", label: "So sánh" },
  { value: "referencePerMeal", label: "Mốc tham chiếu" },
  { value: "penalty", label: "Điểm trừ" },
]

export default function NutrientRulesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Number(searchParams.get("page") ?? 0)
  const sortBy = (searchParams.get("sortBy") ?? "code") as NonNullable<NutrientRuleSearchParams["sortBy"]>
  const direction = (searchParams.get("direction") ?? "DESC") as NonNullable<NutrientRuleSearchParams["direction"]>

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const [deletingItem, setDeletingItem] = useState<NutrientRuleResponse | null>(null)

  function updateParams(patch: Record<string, string | undefined>) {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(patch)) {
      if (!value) next.delete(key)
      else next.set(key, value)
    }
    if (!("page" in patch)) next.set("page", "0")
    setSearchParams(next)
  }

  const listQuery = useAdminNutrientRules({ page, size: PAGE_SIZE, sortBy, direction })
  const deleteMutation = useDeleteAdminNutrientRule()

  const rules = listQuery.data?.result.data ?? []
  const metadata = listQuery.data?.result.metadata

  function openCreateDialog() {
    setEditingId(null)
    setFormOpen(true)
  }

  function openEditDialog(item: NutrientRuleResponse) {
    setEditingId(item.id)
    setFormOpen(true)
  }

  async function handleDelete() {
    if (!deletingItem) return
    try {
      await deleteMutation.mutateAsync({ pathParams: { id: deletingItem.id } })
      toast.success("Đã xóa quy tắc dinh dưỡng")
      setDeletingItem(null)
    } catch {
      toast.error("Không thể xóa, vui lòng thử lại")
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Quy tắc dinh dưỡng"
        description="Ngưỡng chất dinh dưỡng dùng để chấm điểm mức độ phù hợp món ăn theo bệnh lý và mục tiêu sức khỏe."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setImportOpen(true)}>
              <UploadIcon />
              Import Excel
            </Button>
            <Button onClick={openCreateDialog}>
              <PlusIcon />
              Thêm quy tắc
            </Button>
          </div>
        }
      />

      <Card className="gap-0 py-0">
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
          <span className="text-xs text-muted-foreground">Sắp xếp theo</span>
          <Select value={sortBy} onValueChange={(value) => updateParams({ sortBy: value })}>
            <SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={direction} onValueChange={(value) => updateParams({ direction: value })}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ASC">Tăng dần</SelectItem>
              <SelectItem value="DESC">Giảm dần</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {listQuery.isLoading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : listQuery.isError ? (
          <ErrorState title="Không tải được danh sách quy tắc" />
        ) : rules.length === 0 ? (
          <EmptyState
            title="Chưa có quy tắc nào"
            description="Thêm mới hoặc import từ Excel để bắt đầu chấm điểm dinh dưỡng."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã quy tắc</TableHead>
                <TableHead>Chất dinh dưỡng</TableHead>
                <TableHead>Phạm vi áp dụng</TableHead>
                <TableHead>Ghi chú tham chiếu</TableHead>
                <TableHead className="w-24 text-right">Điểm trừ</TableHead>
                <TableHead className="w-28 text-right">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rules.map((rule) => (
                <TableRow key={rule.id}>
                  <TableCell className="font-mono text-xs">{rule.code}</TableCell>
                  <TableCell>
                    <div className="font-medium">{rule.nutrientCode}</div>
                    <div className="text-xs text-muted-foreground">
                      {rule.comparison === "ABOVE" ? "Vượt" : "Dưới"} {rule.referencePerMeal} {rule.unit} / bữa
                    </div>
                  </TableCell>
                  <TableCell className="max-w-64">
                    <div className="flex flex-wrap gap-1">
                      {rule.conditionCodes.map((code) => (
                        <Badge key={`condition-${code}`} variant="outline" title="Bệnh lý">
                          Bệnh lý: {code}
                        </Badge>
                      ))}
                      {rule.goalCodes.map((code) => (
                        <Badge key={`goal-${code}`} variant="secondary" title="Mục tiêu sức khỏe">
                          Mục tiêu: {code}
                        </Badge>
                      ))}
                      {rule.conditionCodes.length === 0 && rule.goalCodes.length === 0 && (
                        <span className="text-xs text-muted-foreground">Áp dụng chung</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-72 truncate text-xs text-muted-foreground">
                    {rule.reference}
                  </TableCell>
                  <TableCell className="text-right font-medium text-destructive">−{rule.penalty}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Sửa"
                        onClick={() => openEditDialog(rule)}
                      >
                        <PencilIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Xóa"
                        onClick={() => setDeletingItem(rule)}
                      >
                        <Trash2Icon className="text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {metadata && (
          <DataTablePagination
            metadata={metadata}
            onPageChange={(nextPage) => updateParams({ page: String(nextPage) })}
          />
        )}
      </Card>

      <NutrientRuleFormDialog open={formOpen} onOpenChange={setFormOpen} editingId={editingId} />
      <ExcelImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        title="Import quy tắc dinh dưỡng từ Excel"
        requiredColumns="code | nutrientCode | unit | comparison | referencePerMeal | conditionCodes | goalCodes | penalty | reference"
        useImportMutation={useImportAdminNutrientRules}
      />
      <ConfirmDialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => !open && setDeletingItem(null)}
        title={`Xóa quy tắc "${deletingItem?.code ?? ""}"?`}
        description="Quy tắc và toàn bộ điều kiện/mục tiêu áp dụng sẽ bị xóa vĩnh viễn. Các đánh giá đã lưu trước đó không thay đổi."
        destructive
        confirmLabel="Xóa quy tắc"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
