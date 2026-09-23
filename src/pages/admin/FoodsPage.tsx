import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import { FlaskConicalIcon, ImageOffIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"
import { DataTablePagination } from "@/components/common/DataTablePagination"
import { EmptyState, ErrorState } from "@/components/common/DataState"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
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
import { useDebounce } from "@/hooks/useDebounce"
import { FOOD_TYPES } from "@/schemas/food.schema"
import { FOOD_TYPE_LABEL } from "@/features/admin-foods/foodType.constants"
import type { AdminFoodSummary } from "@/types/food.type"
import {
  useAdminFoods,
  useDeactivateAdminFood,
  useUpdateAdminFoodStatus,
} from "@/features/admin-foods/adminFoods.resource"
import { FoodFormDialog } from "@/features/admin-foods/FoodFormDialog"
import { FoodNutrientsDialog } from "@/features/admin-foods/FoodNutrientsDialog"

const PAGE_SIZE = 10

export default function FoodsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Number(searchParams.get("page") ?? 0)
  const type = searchParams.get("type") ?? "ALL"
  const isActiveFilter = searchParams.get("isActive") ?? "ALL"
  const searchInput = searchParams.get("search") ?? ""

  const [localSearch, setLocalSearch] = useState(searchInput)
  const debouncedSearch = useDebounce(localSearch, 400)

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [nutrientsFoodId, setNutrientsFoodId] = useState<string | null>(null)
  const [deletingItem, setDeletingItem] = useState<AdminFoodSummary | null>(null)

  function updateParams(patch: Record<string, string | undefined>) {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(patch)) {
      if (!value || value === "ALL") next.delete(key)
      else next.set(key, value)
    }
    if (!("page" in patch)) next.set("page", "0")
    setSearchParams(next)
  }

  useEffect(() => {
    setSearchParams((prev) => {
      const currentSearch = prev.get("search") ?? ""
      if (currentSearch === debouncedSearch) return prev

      const next = new URLSearchParams(prev)
      if (debouncedSearch) next.set("search", debouncedSearch)
      else next.delete("search")
      next.set("page", "0")
      return next
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  const listQuery = useAdminFoods({
    page,
    size: PAGE_SIZE,
    sortBy: "name",
    direction: "ASC",
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(type !== "ALL" ? { type } : {}),
    ...(isActiveFilter !== "ALL" ? { isActive: isActiveFilter === "true" } : {}),
  })

  const toggleStatusMutation = useUpdateAdminFoodStatus()
  const deleteMutation = useDeactivateAdminFood()

  const foods = listQuery.data?.result.data ?? []
  const metadata = listQuery.data?.result.metadata

  function openCreateDialog() {
    setEditingId(null)
    setFormOpen(true)
  }

  function openEditDialog(item: AdminFoodSummary) {
    setEditingId(item.id)
    setFormOpen(true)
  }

  async function handleToggleStatus(item: AdminFoodSummary, nextValue: boolean) {
    try {
      await toggleStatusMutation.mutateAsync({
        pathParams: { id: item.id },
        data: { isActive: nextValue },
      })
      toast.success(nextValue ? "Đã bật cung cấp" : "Đã ngừng cung cấp")
    } catch {
      toast.error("Không thể đổi trạng thái, vui lòng thử lại")
    }
  }

  async function handleDelete() {
    if (!deletingItem) return
    try {
      await deleteMutation.mutateAsync({ pathParams: { id: deletingItem.id } })
      toast.success("Đã ngừng cung cấp thực phẩm")
      setDeletingItem(null)
    } catch {
      toast.error("Không thể thực hiện, vui lòng thử lại")
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Thực phẩm"
        description="Quản lý metadata, bí danh và dữ liệu an toàn của thực phẩm trong catalog."
        actions={
          <Button onClick={openCreateDialog}>
            <PlusIcon />
            Thêm thực phẩm
          </Button>
        }
      />

      <Card className="gap-0 py-0">
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
          <div className="relative w-full max-w-xs">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Tìm theo tên thực phẩm..."
              className="pl-8"
            />
          </div>
          <Select value={type} onValueChange={(value) => updateParams({ type: value })}>
            <SelectTrigger className="w-44"><SelectValue placeholder="Loại thực phẩm" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả loại</SelectItem>
              {FOOD_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{FOOD_TYPE_LABEL[t]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={isActiveFilter} onValueChange={(value) => updateParams({ isActive: value })}>
            <SelectTrigger className="w-44"><SelectValue placeholder="Trạng thái" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
              <SelectItem value="true">Đang cung cấp</SelectItem>
              <SelectItem value="false">Ngừng cung cấp</SelectItem>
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
          <ErrorState title="Không tải được danh sách thực phẩm" />
        ) : foods.length === 0 ? (
          <EmptyState title="Chưa có thực phẩm" description="Thêm mới để bắt đầu xây dựng catalog." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14"></TableHead>
                <TableHead>Tên</TableHead>
                <TableHead>Loại</TableHead>
                <TableHead>Danh mục</TableHead>
                <TableHead>Thương hiệu</TableHead>
                <TableHead className="w-32">An toàn</TableHead>
                <TableHead className="w-36">Trạng thái</TableHead>
                <TableHead className="w-32 text-right">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {foods.map((food) => (
                <TableRow key={food.id}>
                  <TableCell>
                    {food.imageUrl ? (
                      <img
                        src={food.imageUrl}
                        alt={food.name}
                        className="size-9 rounded-md border border-border object-cover"
                      />
                    ) : (
                      <div className="flex size-9 items-center justify-center rounded-md border border-dashed border-border text-muted-foreground">
                        <ImageOffIcon className="size-4" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{food.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{FOOD_TYPE_LABEL[food.type]}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{food.category || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{food.brand || "—"}</TableCell>
                  <TableCell>
                    <Badge variant={food.safetyReviewed ? "success" : "secondary"}>
                      {food.safetyReviewed ? "Đã kiểm duyệt" : "Chưa kiểm duyệt"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={food.isActive}
                        onCheckedChange={(checked) => handleToggleStatus(food, checked)}
                        disabled={toggleStatusMutation.isPending}
                      />
                      <Badge variant={food.isActive ? "success" : "secondary"}>
                        {food.isActive ? "Cung cấp" : "Ngừng"}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Dinh dưỡng"
                        onClick={() => setNutrientsFoodId(food.id)}
                      >
                        <FlaskConicalIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Sửa"
                        onClick={() => openEditDialog(food)}
                      >
                        <PencilIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Ngừng cung cấp"
                        onClick={() => setDeletingItem(food)}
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

      <FoodFormDialog open={formOpen} onOpenChange={setFormOpen} editingId={editingId} />
      <FoodNutrientsDialog
        open={Boolean(nutrientsFoodId)}
        onOpenChange={(open) => !open && setNutrientsFoodId(null)}
        foodId={nutrientsFoodId}
      />
      <ConfirmDialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => !open && setDeletingItem(null)}
        title={`Ngừng cung cấp "${deletingItem?.name ?? ""}"?`}
        description="Thực phẩm sẽ chuyển sang trạng thái ngừng cung cấp, dữ liệu công thức và lịch sử liên quan vẫn được giữ nguyên. Có thể bật lại bất cứ lúc nào."
        destructive
        confirmLabel="Ngừng cung cấp"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
