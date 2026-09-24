import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import { PlusIcon, PencilIcon, SearchIcon, Trash2Icon, UploadIcon } from "lucide-react"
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useDebounce } from "@/hooks/useDebounce"
import type { CatalogItem } from "@/types/catalog.type"
import type { CatalogResource } from "@/features/catalog/catalogResource"
import { CatalogFormDialog } from "@/features/catalog/CatalogFormDialog"
import { ExcelImportDialog } from "@/components/common/ExcelImportDialog"

const CATALOG_IMPORT_COLUMNS = "code | name | description | iconName | iconFamily | displayOrder | color | isActive"

interface CatalogPageProps {
  resource: CatalogResource
  title: string
  description: string
}

const PAGE_SIZE = 10

export function CatalogPage({ resource, title, description }: CatalogPageProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Number(searchParams.get("page") ?? 0)
  const [searchTerm, setSearchTerm] = useState("")
  const debouncedSearch = useDebounce(searchTerm, 250)

  const [formOpen, setFormOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null)
  const [deletingItem, setDeletingItem] = useState<CatalogItem | null>(null)

  const listQuery = resource.useList({
    page,
    size: PAGE_SIZE,
    sortBy: "displayOrder",
    direction: "ASC",
  })

  const toggleStatusMutation = resource.useToggleStatus()
  const deleteMutation = resource.useDelete()

  const metadata = listQuery.data?.result.metadata

  const filteredItems = useMemo(() => {
    const items = listQuery.data?.result.data ?? []
    if (!debouncedSearch.trim()) return items
    const term = debouncedSearch.trim().toLowerCase()
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(term) || item.code.toLowerCase().includes(term),
    )
  }, [listQuery.data, debouncedSearch])

  function goToPage(nextPage: number) {
    const next = new URLSearchParams(searchParams)
    next.set("page", String(nextPage))
    setSearchParams(next)
  }

  function openCreateDialog() {
    setEditingItem(null)
    setFormOpen(true)
  }

  function openEditDialog(item: CatalogItem) {
    setEditingItem(item)
    setFormOpen(true)
  }

  async function handleToggleStatus(item: CatalogItem, nextValue: boolean) {
    try {
      await toggleStatusMutation.mutateAsync({
        pathParams: { id: item.id },
        data: { isActive: nextValue },
      })
      toast.success(nextValue ? "Đã bật hoạt động" : "Đã tắt hoạt động")
    } catch {
      toast.error("Không thể đổi trạng thái, vui lòng thử lại")
    }
  }

  async function handleDelete() {
    if (!deletingItem) return
    try {
      await deleteMutation.mutateAsync({ pathParams: { id: deletingItem.id } })
      toast.success("Đã xóa")
      setDeletingItem(null)
    } catch (error) {
      const err = error as { response?: { status?: number } }
      if (err.response?.status === 409) {
        toast.error("Mục đang được sử dụng, hãy tắt trạng thái hoạt động thay vì xóa")
      } else {
        toast.error("Không thể xóa, vui lòng thử lại")
      }
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            <Button variant="outline" onClick={() => setImportOpen(true)}>
              <UploadIcon />
              Import Excel
            </Button>
            <Button onClick={openCreateDialog}>
              <PlusIcon />
              Thêm mới
            </Button>
          </>
        }
      />

      <Card className="gap-0 py-0">
        <div className="flex items-center gap-2 border-b border-border p-3">
          <div className="relative w-full max-w-xs">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm theo mã hoặc tên (trong trang hiện tại)"
              className="pl-8"
            />
          </div>
        </div>

        {listQuery.isLoading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        ) : listQuery.isError ? (
          <ErrorState title="Không tải được danh sách" />
        ) : filteredItems.length === 0 ? (
          <EmptyState
            title="Chưa có dữ liệu"
            description="Thêm mới hoặc import từ Excel để bắt đầu."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14">Thứ tự</TableHead>
                <TableHead>Mã</TableHead>
                <TableHead>Tên</TableHead>
                <TableHead>Mô tả</TableHead>
                <TableHead className="w-20">Màu</TableHead>
                <TableHead className="w-28">Trạng thái</TableHead>
                <TableHead className="w-24 text-right">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="text-muted-foreground">{item.displayOrder ?? "—"}</TableCell>
                  <TableCell className="font-mono text-xs">{item.code}</TableCell>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell className="max-w-64 truncate text-muted-foreground">
                    {item.description || "—"}
                  </TableCell>
                  <TableCell>
                    {item.color ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="size-4 rounded-full border border-border"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-xs text-muted-foreground">{item.color}</span>
                      </span>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={item.isActive}
                        onCheckedChange={(checked) => handleToggleStatus(item, checked)}
                        disabled={toggleStatusMutation.isPending}
                      />
                      <Badge variant={item.isActive ? "success" : "secondary"}>
                        {item.isActive ? "Hoạt động" : "Tắt"}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Sửa"
                        onClick={() => openEditDialog(item)}
                      >
                        <PencilIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Xóa"
                        onClick={() => setDeletingItem(item)}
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

        {metadata && <DataTablePagination metadata={metadata} onPageChange={goToPage} />}
      </Card>

      <CatalogFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        resource={resource}
        editingItem={editingItem}
      />
      <ExcelImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        title="Import từ Excel"
        requiredColumns={CATALOG_IMPORT_COLUMNS}
        useImportMutation={resource.useImport}
      />
      <ConfirmDialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => !open && setDeletingItem(null)}
        title={`Xóa "${deletingItem?.name ?? ""}"?`}
        description="Hành động không thể hoàn tác. Nếu mục đang được người dùng sử dụng, hãy tắt trạng thái hoạt động thay vì xóa."
        destructive
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
