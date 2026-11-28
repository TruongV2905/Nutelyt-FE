import { useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import { BarChart3Icon, SearchIcon, ShieldBanIcon, ShieldCheckIcon, ShieldOffIcon } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"
import { DataTablePagination } from "@/components/common/DataTablePagination"
import { EmptyState, ErrorState } from "@/components/common/DataState"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { getApiErrorMessage } from "@/hooks/userAPI"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useDebounce } from "@/hooks/useDebounce"
import { formatDateTimeVietnam } from "@/utils/timeFeature"
import { ROUTE } from "@/models/routePath"
import type { AdminUser, UserStatus } from "@/types/user.type"
import { useAdminUsers, useUpdateAdminUserStatus } from "@/features/admin-users/adminUsers.resource"
import { UserKpiCards } from "@/features/admin-users/UserKpiCards"

const PAGE_SIZE = 10

const STATUS_LABEL: Record<UserStatus, string> = {
  ACTIVE: "Hoạt động",
  INACTIVE: "Ngừng hoạt động",
  BANNED: "Đã khóa",
}

const STATUS_VARIANT: Record<UserStatus, "success" | "secondary" | "destructive"> = {
  ACTIVE: "success",
  INACTIVE: "secondary",
  BANNED: "destructive",
}

export default function UsersPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Number(searchParams.get("page") ?? 0)
  const status = searchParams.get("status") ?? "ALL"
  const role = searchParams.get("role") ?? "ALL"
  const searchInput = searchParams.get("search") ?? ""

  const [localSearch, setLocalSearch] = useState(searchInput)
  const debouncedSearch = useDebounce(localSearch, 400)

  const [pendingStatusChange, setPendingStatusChange] = useState<{
    user: AdminUser
    nextStatus: UserStatus
  } | null>(null)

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
  }, [debouncedSearch, setSearchParams])

  const listQuery = useAdminUsers({
    page,
    size: PAGE_SIZE,
    sortBy: "createdAt",
    direction: "DESC",
    ...(searchInput ? { search: searchInput } : {}),
    ...(status !== "ALL" ? { status } : {}),
    ...(role !== "ALL" ? { role } : {}),
  })

  const updateStatusMutation = useUpdateAdminUserStatus()

  const users = listQuery.data?.result?.data ?? []
  const metadata = listQuery.data?.result?.metadata

  async function confirmStatusChange() {
    if (!pendingStatusChange) return
    try {
      await updateStatusMutation.mutateAsync({
        pathParams: { id: pendingStatusChange.user.id },
        data: { status: pendingStatusChange.nextStatus },
      })
      toast.success("Cập nhật trạng thái thành công")
      setPendingStatusChange(null)
    } catch (error) {
      const err = error as { response?: { status?: number } }
      if (err.response?.status === 409) {
        toast.error("Không thể đổi trạng thái tài khoản ADMIN")
      } else {
        toast.error(getApiErrorMessage(error, "Không thể cập nhật, vui lòng thử lại"))
      }
      setPendingStatusChange(null)
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Người dùng"
        description="Danh sách tài khoản CLIENT và ADMIN. Nhấn vào một dòng để xem chi tiết & biểu đồ tần suất sử dụng."
      />

      <UserKpiCards />

      <Card className="gap-0 py-0">
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
          <div className="relative w-full max-w-xs">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Tìm theo email, tên, mã, SĐT..."
              className="pl-8"
            />
          </div>
          <Select value={role} onValueChange={(value) => updateParams({ role: value })}>
            <SelectTrigger className="w-36"><SelectValue placeholder="Vai trò" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả vai trò</SelectItem>
              <SelectItem value="CLIENT">CLIENT</SelectItem>
              <SelectItem value="ADMIN">ADMIN</SelectItem>
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={(value) => updateParams({ status: value })}>
            <SelectTrigger className="w-44"><SelectValue placeholder="Trạng thái" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
              <SelectItem value="ACTIVE">Hoạt động</SelectItem>
              <SelectItem value="INACTIVE">Ngừng hoạt động</SelectItem>
              <SelectItem value="BANNED">Đã khóa</SelectItem>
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
          <ErrorState title="Không tải được danh sách người dùng" />
        ) : users.length === 0 ? (
          <EmptyState title="Không có người dùng phù hợp" description="Thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Người dùng</TableHead>
                <TableHead>Mã</TableHead>
                <TableHead>Điện thoại</TableHead>
                <TableHead>Vai trò</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Ngày tạo</TableHead>
                <TableHead className="w-16 text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow
                  key={user.id}
                  onClick={() => navigate(`${ROUTE.ADMIN_USERS}/${user.id}`)}
                  className="cursor-pointer"
                >
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Avatar className="size-8">
                        <AvatarImage
                          src={user.avatarUrl ?? undefined}
                          alt={user.fullName ?? user.email}
                        />
                        <AvatarFallback>
                          {(user.fullName ?? user.email).slice(0, 1).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{user.fullName || "—"}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{user.code || "—"}</TableCell>
                  <TableCell>{user.phone || "—"}</TableCell>
                  <TableCell>
                    <Badge variant={user.role === "ADMIN" ? "info" : "outline"}>{user.role}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[user.status]}>{STATUS_LABEL[user.status]}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDateTimeVietnam(user.createdAt)}
                  </TableCell>
                  <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`${ROUTE.ADMIN_USERS}/${user.id}`)}
                      >
                        <BarChart3Icon className="size-3.5" />
                        Thống kê
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={user.role === "ADMIN"}
                          >
                            Đổi trạng thái
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            disabled={user.status === "ACTIVE"}
                            onClick={() => setPendingStatusChange({ user, nextStatus: "ACTIVE" })}
                          >
                            <ShieldCheckIcon /> Kích hoạt
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            disabled={user.status === "INACTIVE"}
                            onClick={() => setPendingStatusChange({ user, nextStatus: "INACTIVE" })}
                          >
                            <ShieldOffIcon /> Ngừng hoạt động
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant="destructive"
                            disabled={user.status === "BANNED"}
                            onClick={() => setPendingStatusChange({ user, nextStatus: "BANNED" })}
                          >
                            <ShieldBanIcon /> Khóa tài khoản
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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

      <ConfirmDialog
        open={Boolean(pendingStatusChange)}
        onOpenChange={(open) => !open && setPendingStatusChange(null)}
        title={`Đổi trạng thái tài khoản?`}
        description={
          pendingStatusChange
            ? `Chuyển "${pendingStatusChange.user.email}" sang trạng thái ${STATUS_LABEL[pendingStatusChange.nextStatus]}.`
            : undefined
        }
        destructive={pendingStatusChange?.nextStatus === "BANNED"}
        loading={updateStatusMutation.isPending}
        onConfirm={confirmStatusChange}
      />
    </div>
  )
}
