import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import { ImageOffIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"
import { DataTablePagination } from "@/components/common/DataTablePagination"
import { EmptyState, ErrorState } from "@/components/common/DataState"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { FoodCombobox } from "@/components/common/FoodCombobox"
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
import type { AdminRecipeSummary, RecipeSourceType } from "@/types/recipe.type"
import {
  useAdminRecipes,
  useDeactivateAdminRecipe,
  useUpdateAdminRecipeStatus,
} from "@/features/admin-recipes/adminRecipes.resource"
import { RecipeFormDialog } from "@/features/admin-recipes/RecipeFormDialog"

const PAGE_SIZE = 10

const SOURCE_TYPE_LABEL: Record<RecipeSourceType, string> = {
  DATASET: "Dataset",
  USER: "Người dùng",
  AI: "AI",
  ADMIN: "Admin",
}

export default function RecipesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Number(searchParams.get("page") ?? 0)
  const category = searchParams.get("category") ?? ""
  const isActiveFilter = searchParams.get("isActive") ?? "ALL"
  const foodId = searchParams.get("foodId") ?? ""
  const searchInput = searchParams.get("search") ?? ""

  const [localSearch, setLocalSearch] = useState(searchInput)
  const debouncedSearch = useDebounce(localSearch, 400)
  const [localCategory, setLocalCategory] = useState(category)
  const debouncedCategory = useDebounce(localCategory, 400)

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingItem, setDeletingItem] = useState<AdminRecipeSummary | null>(null)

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
      const currentCategory = prev.get("category") ?? ""
      if (currentSearch === debouncedSearch && currentCategory === debouncedCategory) return prev

      const next = new URLSearchParams(prev)
      if (debouncedSearch) next.set("search", debouncedSearch)
      else next.delete("search")
      if (debouncedCategory) next.set("category", debouncedCategory)
      else next.delete("category")
      next.set("page", "0")
      return next
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, debouncedCategory])

  const listQuery = useAdminRecipes({
    page,
    size: PAGE_SIZE,
    sortBy: "name",
    direction: "ASC",
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(debouncedCategory ? { category: debouncedCategory } : {}),
    ...(isActiveFilter !== "ALL" ? { isActive: isActiveFilter === "true" } : {}),
    ...(foodId ? { foodId } : {}),
  })

  const toggleStatusMutation = useUpdateAdminRecipeStatus()
  const deleteMutation = useDeactivateAdminRecipe()

  const recipes = listQuery.data?.result.data ?? []
  const metadata = listQuery.data?.result.metadata

  function openCreateDialog() {
    setEditingId(null)
    setFormOpen(true)
  }

  function openEditDialog(item: AdminRecipeSummary) {
    setEditingId(item.id)
    setFormOpen(true)
  }

  async function handleToggleStatus(item: AdminRecipeSummary, nextValue: boolean) {
    try {
      await toggleStatusMutation.mutateAsync({
        pathParams: { id: item.id },
        data: { isActive: nextValue },
      })
      toast.success(nextValue ? "Đã kích hoạt công thức" : "Đã tắt công thức")
    } catch {
      toast.error("Không thể đổi trạng thái, vui lòng thử lại")
    }
  }

  async function handleDelete() {
    if (!deletingItem) return
    try {
      await deleteMutation.mutateAsync({ pathParams: { id: deletingItem.id } })
      toast.success("Đã ngừng cung cấp công thức")
      setDeletingItem(null)
    } catch {
      toast.error("Không thể thực hiện, vui lòng thử lại")
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Công thức"
        description="Quản lý công thức catalog ADMIN và DATASET gắn với món ăn."
        actions={
          <Button onClick={openCreateDialog}>
            <PlusIcon />
            Thêm công thức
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
              placeholder="Tìm theo tên công thức..."
              className="pl-8"
            />
          </div>
          <Input
            value={localCategory}
            onChange={(e) => setLocalCategory(e.target.value)}
            placeholder="Danh mục món ăn..."
            className="w-44"
          />
          <div className="w-64">
            <FoodCombobox
              value={foodId || undefined}
              filterTypes={["DISH"]}
              placeholder="Lọc theo món ăn..."
              onChange={(id) => updateParams({ foodId: id || undefined })}
            />
          </div>
          <Select value={isActiveFilter} onValueChange={(value) => updateParams({ isActive: value })}>
            <SelectTrigger className="w-44"><SelectValue placeholder="Trạng thái" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
              <SelectItem value="true">Đang hoạt động</SelectItem>
              <SelectItem value="false">Ngừng hoạt động</SelectItem>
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
          <ErrorState title="Không tải được danh sách công thức" />
        ) : recipes.length === 0 ? (
          <EmptyState title="Chưa có công thức" description="Thêm mới để bắt đầu xây dựng catalog công thức." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14"></TableHead>
                <TableHead>Tên công thức</TableHead>
                <TableHead>Món ăn</TableHead>
                <TableHead className="w-24">Khẩu phần</TableHead>
                <TableHead className="w-28">Nguồn</TableHead>
                <TableHead className="w-36">Trạng thái</TableHead>
                <TableHead className="w-24 text-right">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recipes.map((recipe) => (
                <TableRow key={recipe.id}>
                  <TableCell>
                    {recipe.food.imageUrl ? (
                      <img
                        src={recipe.food.imageUrl}
                        alt={recipe.food.name}
                        className="size-9 rounded-md border border-border object-cover"
                      />
                    ) : (
                      <div className="flex size-9 items-center justify-center rounded-md border border-dashed border-border text-muted-foreground">
                        <ImageOffIcon className="size-4" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{recipe.name}</TableCell>
                  <TableCell className="text-muted-foreground">{recipe.food.name}</TableCell>
                  <TableCell>{recipe.servings ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{SOURCE_TYPE_LABEL[recipe.sourceType]}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={recipe.isActive}
                        onCheckedChange={(checked) => handleToggleStatus(recipe, checked)}
                        disabled={toggleStatusMutation.isPending}
                      />
                      <Badge variant={recipe.isActive ? "success" : "secondary"}>
                        {recipe.isActive ? "Hoạt động" : "Tắt"}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Sửa"
                        onClick={() => openEditDialog(recipe)}
                      >
                        <PencilIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Ngừng cung cấp"
                        onClick={() => setDeletingItem(recipe)}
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

      <RecipeFormDialog open={formOpen} onOpenChange={setFormOpen} editingId={editingId} />
      <ConfirmDialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => !open && setDeletingItem(null)}
        title={`Ngừng cung cấp công thức "${deletingItem?.name ?? ""}"?`}
        description="Công thức sẽ chuyển sang trạng thái ngừng hoạt động, dữ liệu nguyên liệu và các bước vẫn được giữ nguyên. Có thể bật lại bất cứ lúc nào."
        destructive
        confirmLabel="Ngừng cung cấp"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
