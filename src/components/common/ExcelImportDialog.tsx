import { useState } from "react"
import { toast } from "react-toastify"
import { UploadIcon } from "lucide-react"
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
import { getApiErrorMessage, type MutationHook } from "@/hooks/userAPI"

interface ExcelImportResult {
  totalRows: number
  importedCount: number
}

interface ExcelImportDialogProps<TResult extends ExcelImportResult> {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  requiredColumns: string
  useImportMutation: MutationHook<TResult, FormData>
}

export function ExcelImportDialog<TResult extends ExcelImportResult>({
  open,
  onOpenChange,
  title,
  requiredColumns,
  useImportMutation,
}: ExcelImportDialogProps<TResult>) {
  const [file, setFile] = useState<File | null>(null)
  const [sheetNumber, setSheetNumber] = useState("")
  const importMutation = useImportMutation()

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!file) {
      toast.error("Vui lòng chọn file Excel (.xlsx/.xls)")
      return
    }

    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await importMutation.mutateAsync({
        data: formData,
        pathParams: sheetNumber ? { sheetNumber: Number(sheetNumber) } : undefined,
      })
      toast.success(
        `Import thành công: ${res.result?.importedCount ?? 0}/${res.result?.totalRows ?? 0} dòng`,
      )
      setFile(null)
      setSheetNumber("")
      onOpenChange(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Import thất bại, vui lòng kiểm tra lại file"))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            File .xlsx/.xls, dòng đầu tiên của sheet cần có đủ cột (thứ tự tự do):
            <code className="mt-1 block rounded bg-muted px-2 py-1 text-xs">{requiredColumns}</code>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="import-file">File Excel</Label>
            <Input
              id="import-file"
              type="file"
              accept=".xlsx,.xls"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="sheet-number">Số thứ tự sheet</Label>
            <Input
              id="sheet-number"
              type="number"
              min={1}
              placeholder="Điền số thứ tự sheet"
              value={sheetNumber}
              onChange={(e) => setSheetNumber(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={importMutation.isPending}>
              <UploadIcon />
              {importMutation.isPending ? "Đang import..." : "Import"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
