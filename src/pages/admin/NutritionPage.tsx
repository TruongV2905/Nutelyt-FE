import { useState } from "react"
import { PlusIcon } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"
import { EmptyState, ErrorState } from "@/components/common/DataState"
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
import { useAdminNutrients, useAdminUnits } from "@/features/admin-nutrition/adminNutrition.resource"
import { UnitFormDialog } from "@/features/admin-nutrition/UnitFormDialog"
import { NutrientFormDialog } from "@/features/admin-nutrition/NutrientFormDialog"

export default function NutritionPage() {
  const [unitDialogOpen, setUnitDialogOpen] = useState(false)
  const [nutrientDialogOpen, setNutrientDialogOpen] = useState(false)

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

      <Card className="gap-0 py-0">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border py-4">
          <div>
            <CardTitle>Đơn vị</CardTitle>
            <CardDescription>Đơn vị dùng cho số lượng nguyên liệu và cơ sở chất dinh dưỡng.</CardDescription>
          </div>
          <CardAction>
            <Button size="sm" onClick={() => setUnitDialogOpen(true)}>
              <PlusIcon />
              Thêm đơn vị
            </Button>
          </CardAction>
        </CardHeader>

        {unitsQuery.isLoading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        ) : unitsQuery.isError ? (
          <ErrorState title="Không tải được danh sách đơn vị" />
        ) : units.length === 0 ? (
          <EmptyState title="Chưa có đơn vị nào" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã</TableHead>
                <TableHead>Tên</TableHead>
                <TableHead>Ký hiệu</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {units.map((unit) => (
                <TableRow key={unit.id}>
                  <TableCell className="font-mono text-xs">{unit.code}</TableCell>
                  <TableCell className="font-medium">{unit.name}</TableCell>
                  <TableCell className="text-muted-foreground">{unit.symbol}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <Card className="gap-0 py-0">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border py-4">
          <div>
            <CardTitle>Chất dinh dưỡng</CardTitle>
            <CardDescription>Định nghĩa chất dinh dưỡng dùng để khai báo nutrient facts của thực phẩm.</CardDescription>
          </div>
          <CardAction>
            <Button size="sm" onClick={() => setNutrientDialogOpen(true)}>
              <PlusIcon />
              Thêm chất dinh dưỡng
            </Button>
          </CardAction>
        </CardHeader>

        {nutrientsQuery.isLoading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        ) : nutrientsQuery.isError ? (
          <ErrorState title="Không tải được danh sách chất dinh dưỡng" />
        ) : nutrients.length === 0 ? (
          <EmptyState title="Chưa có chất dinh dưỡng nào" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã</TableHead>
                <TableHead>Tên</TableHead>
                <TableHead>Đơn vị</TableHead>
                <TableHead>Mô tả</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {nutrients.map((nutrient) => (
                <TableRow key={nutrient.id}>
                  <TableCell className="font-mono text-xs">{nutrient.code}</TableCell>
                  <TableCell className="font-medium">{nutrient.name}</TableCell>
                  <TableCell className="text-muted-foreground">{nutrient.unit}</TableCell>
                  <TableCell className="max-w-64 truncate text-muted-foreground">
                    {nutrient.description || "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <UnitFormDialog open={unitDialogOpen} onOpenChange={setUnitDialogOpen} />
      <NutrientFormDialog open={nutrientDialogOpen} onOpenChange={setNutrientDialogOpen} />
    </div>
  )
}
