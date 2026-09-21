import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Metadata } from "@/types/common.starter"

interface DataTablePaginationProps {
  metadata: Metadata
  onPageChange: (page: number) => void
}

export function DataTablePagination({ metadata, onPageChange }: DataTablePaginationProps) {
  const { page, totalPages, totalElements, currentElements, hasNext, hasPrevious } = metadata

  if (totalElements === 0) return null

  return (
    <div className="flex flex-col gap-2 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted-foreground">
        Hiển thị <span className="font-medium text-foreground">{currentElements}</span> / tổng{" "}
        <span className="font-medium text-foreground">{totalElements}</span> kết quả — trang{" "}
        <span className="font-medium text-foreground">{page + 1}</span>/{Math.max(totalPages, 1)}
      </p>
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          disabled={!hasPrevious}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeftIcon />
          Trước
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasNext}
          onClick={() => onPageChange(page + 1)}
        >
          Sau
          <ChevronRightIcon />
        </Button>
      </div>
    </div>
  )
}
