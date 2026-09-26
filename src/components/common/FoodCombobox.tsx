import { useEffect, useRef, useState } from "react"
import { SearchIcon, XIcon, Loader2Icon } from "lucide-react"
import { cn } from "cn"
import { Input } from "@/components/ui/input"
import { useDebounce } from "@/hooks/useDebounce"
import { useAdminFoods } from "@/features/admin-foods/adminFoods.resource"
import type { AdminFoodSummary, FoodType } from "@/types/food.type"

interface FoodComboboxProps {
  value?: string
  initialLabel?: string
  onChange: (foodId: string, food?: AdminFoodSummary) => void
  filterTypes?: FoodType[]
  placeholder?: string
  disabled?: boolean
}

export function FoodCombobox({
  value,
  initialLabel,
  onChange,
  filterTypes,
  placeholder = "Tìm theo tên thực phẩm...",
  disabled,
}: FoodComboboxProps) {
  const [query, setQuery] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const [selectedLabel, setSelectedLabel] = useState(initialLabel ?? "")
  const containerRef = useRef<HTMLDivElement>(null)
  const debouncedQuery = useDebounce(query, 300)

  // initialLabel thường đến sau (từ dữ liệu detail tải bất đồng bộ) — điều chỉnh state
  // ngay trong lúc render thay vì dùng useEffect để tránh render thừa.
  const [prevInitialLabel, setPrevInitialLabel] = useState(initialLabel)
  if (initialLabel !== prevInitialLabel) {
    setPrevInitialLabel(initialLabel)
    if (initialLabel) setSelectedLabel(initialLabel)
  }

  // BE chỉ nhận 1 giá trị `type`; khi cần lọc nhiều loại (ví dụ INGREDIENT + SEASONING)
  // thì không gửi `type` lên BE, thay vào đó lọc lại kết quả ở client bên dưới.
  const singleType = filterTypes?.length === 1 ? filterTypes[0] : undefined
  const isMultiTypeFilter = Boolean(filterTypes && filterTypes.length > 1)

  const listQuery = useAdminFoods(
    {
      search: debouncedQuery || undefined,
      // Lọc nhiều loại là lọc lại ở client trên 1 trang kết quả — lấy trang lớn hơn
      // để giảm khả năng trang đầu toàn kết quả bị lọc bỏ, trông như "không có kết quả".
      size: isMultiTypeFilter ? 30 : 10,
      isActive: true,
      ...(singleType ? { type: singleType } : {}),
    },
    { enabled: isOpen },
  )

  const rawResults = listQuery.data?.result.data ?? []
  const results = isMultiTypeFilter
    ? rawResults.filter((food) => filterTypes!.includes(food.type))
    : rawResults

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  function handleSelect(food: AdminFoodSummary) {
    onChange(food.id, food)
    setSelectedLabel(food.name)
    setQuery("")
    setIsOpen(false)
  }

  function handleClear(event: React.MouseEvent) {
    event.stopPropagation()
    onChange("", undefined)
    setSelectedLabel("")
    setQuery("")
  }

  const showSelected = Boolean(value) && Boolean(selectedLabel) && !isOpen

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={showSelected ? selectedLabel : query}
          onChange={(e) => {
            setQuery(e.target.value)
            if (!isOpen) setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          disabled={disabled}
          className="pl-8 pr-8"
        />
        {value ? (
          <button
            type="button"
            onClick={handleClear}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Bỏ chọn"
          >
            <XIcon className="size-4" />
          </button>
        ) : null}
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 max-h-64 w-full overflow-auto rounded-md border border-border bg-popover shadow-md">
          {listQuery.isLoading ? (
            <div className="flex items-center gap-2 p-3 text-sm text-muted-foreground">
              <Loader2Icon className="size-4 animate-spin" />
              Đang tìm...
            </div>
          ) : results.length === 0 ? (
            <div className="p-3 text-sm text-muted-foreground">Không tìm thấy thực phẩm phù hợp</div>
          ) : (
            results.map((food) => (
              <button
                key={food.id}
                type="button"
                onClick={() => handleSelect(food)}
                className={cn(
                  "flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent",
                  food.id === value && "bg-accent",
                )}
              >
                {food.imageUrl ? (
                  <img src={food.imageUrl} alt="" className="size-6 shrink-0 rounded object-cover" />
                ) : (
                  <div className="size-6 shrink-0 rounded bg-muted" />
                )}
                <span className="flex-1 truncate">{food.name}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{food.type}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
