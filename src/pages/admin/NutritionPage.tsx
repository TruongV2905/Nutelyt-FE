import { useState, type ReactNode } from "react"
import { PlusIcon, UploadIcon } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState, ErrorState } from "@/components/common/DataState"
import { ExcelImportDialog } from "@/components/common/ExcelImportDialog"
import { Card, CardHeader, CardTitle, CardDescription, CardAction } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  useAdminNutrients,
  useAdminUnits,
  useImportAdminNutrients,
  useImportAdminUnits,
} from "@/features/admin-nutrition/adminNutrition.resource"
import { UnitFormDialog } from "@/features/admin-nutrition/UnitFormDialog"
import { NutrientFormDialog } from "@/features/admin-nutrition/NutrientFormDialog"
import type { NutrientItem, UnitItem } from "@/types/nutrition.type"

interface NutritionResourceCardProps<T> {
  title: string
  description: string
  addLabel: string
  onAdd: () => void
  onImport: () => void
  isLoading: boolean
  isError: boolean
  errorTitle: string
  emptyTitle: string
  items: T[]
  columns: string[]
  renderRow: (item: T) => ReactNode
}

function NutritionResourceCard<T>({
  title,
  description,
  addLabel,
  onAdd,
  onImport,
  isLoading,
  isError,
  errorTitle,
  emptyTitle,
  items,
  columns,
  renderRow,
}: NutritionResourceCardProps<T>) {
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border py-4">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <CardAction className="flex gap-2">
          <Button size="sm" variant="outline" onClick={onImport}>
            <UploadIcon />
            Import Excel
          </Button>
          <Button size="sm" onClick={onAdd}>
            <PlusIcon />
            {addLabel}
          </Button>
        </CardAction>
      </CardHeader>

      {isLoading ? (
        <div className="space-y-2 p-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState title={errorTitle} />
      ) : items.length === 0 ? (
        <EmptyState title={emptyTitle} />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column}>{column}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>{items.map(renderRow)}</TableBody>
        </Table>
      )}
    </Card>
  )
}

export default function NutritionPage() {
  const [unitDialogOpen, setUnitDialogOpen] = useState(false)
  const [nutrientDialogOpen, setNutrientDialogOpen] = useState(false)
  const [unitImportOpen, setUnitImportOpen] = useState(false)
  const [nutrientImportOpen, setNutrientImportOpen] = useState(false)

  const unitsQuery = useAdminUnits()
  const nutrientsQuery = useAdminNutrients()

  const units = unitsQuery.data?.result ?? []
  const nutrients = nutrientsQuery.data?.result ?? []

  return (
    <div className="space-y-4">
      <PageHeader
        title="Dinh dưỡng"
        description="Đơn vị định lượng và định nghĩa chất dinh dưỡng dùng để khai báo dữ liệu catalog."
      />

      <NutritionResourceCard<UnitItem>
        title="Đơn vị"
        description="Đơn vị dùng cho số lượng nguyên liệu và cơ sở chất dinh dưỡng."
        addLabel="Thêm đơn vị"
        onAdd={() => setUnitDialogOpen(true)}
        onImport={() => setUnitImportOpen(true)}
        isLoading={unitsQuery.isLoading}
        isError={unitsQuery.isError}
        errorTitle="Không tải được danh sách đơn vị"
        emptyTitle="Chưa có đơn vị nào"
        items={units}
        columns={["Mã", "Tên", "Ký hiệu"]}
        renderRow={(unit) => (
          <TableRow key={unit.id}>
            <TableCell className="font-mono text-xs">{unit.code}</TableCell>
            <TableCell className="font-medium">{unit.name}</TableCell>
            <TableCell className="text-muted-foreground">{unit.symbol}</TableCell>
          </TableRow>
        )}
      />

      <NutritionResourceCard<NutrientItem>
        title="Chất dinh dưỡng"
        description="Định nghĩa chất dinh dưỡng dùng để khai báo nutrient facts của thực phẩm."
        addLabel="Thêm chất dinh dưỡng"
        onAdd={() => setNutrientDialogOpen(true)}
        onImport={() => setNutrientImportOpen(true)}
        isLoading={nutrientsQuery.isLoading}
        isError={nutrientsQuery.isError}
        errorTitle="Không tải được danh sách chất dinh dưỡng"
        emptyTitle="Chưa có chất dinh dưỡng nào"
        items={nutrients}
        columns={["Mã", "Tên", "Đơn vị", "Mô tả"]}
        renderRow={(nutrient) => (
          <TableRow key={nutrient.id}>
            <TableCell className="font-mono text-xs">{nutrient.code}</TableCell>
            <TableCell className="font-medium">{nutrient.name}</TableCell>
            <TableCell className="text-muted-foreground">{nutrient.unit}</TableCell>
            <TableCell className="max-w-64 truncate text-muted-foreground">
              {nutrient.description || "—"}
            </TableCell>
          </TableRow>
        )}
      />

      <UnitFormDialog open={unitDialogOpen} onOpenChange={setUnitDialogOpen} />
      <NutrientFormDialog open={nutrientDialogOpen} onOpenChange={setNutrientDialogOpen} />
      <ExcelImportDialog
        open={unitImportOpen}
        onOpenChange={setUnitImportOpen}
        title="Import đơn vị từ Excel"
        requiredColumns="code | name | symbol"
        useImportMutation={useImportAdminUnits}
      />
      <ExcelImportDialog
        open={nutrientImportOpen}
        onOpenChange={setNutrientImportOpen}
        title="Import chất dinh dưỡng từ Excel"
        requiredColumns="code | name | unit | description"
        useImportMutation={useImportAdminNutrients}
      />
    </div>
  )
}
