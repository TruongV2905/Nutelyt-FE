import { useRef, useState } from "react"
import { toast } from "react-toastify"
import { ImageIcon, Loader2Icon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { uploadFile } from "@/utils/uploadFile"

interface ImageUploadFieldProps {
  value?: string
  onChange: (url: string) => void
  folder?: string
}

export function ImageUploadField({ value, onChange, folder = "foods" }: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    setIsUploading(true)
    try {
      const url = await uploadFile(file, folder)
      onChange(url)
    } catch {
      toast.error("Tải ảnh lên thất bại, vui lòng thử lại")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="flex items-center gap-3">
      {value ? (
        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border border-border">
          <img src={value} alt="preview" className="size-full object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-1 right-1 rounded-full bg-black/60 p-0.5 text-white"
            aria-label="Xóa ảnh"
          >
            <XIcon className="size-3" />
          </button>
        </div>
      ) : (
        <div className="flex size-20 shrink-0 items-center justify-center rounded-lg border border-dashed border-border text-muted-foreground">
          <ImageIcon className="size-6" />
        </div>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isUploading}
        onClick={() => inputRef.current?.click()}
      >
        {isUploading ? <Loader2Icon className="animate-spin" /> : null}
        {value ? "Đổi ảnh" : "Tải ảnh lên"}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  )
}
