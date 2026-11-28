import { ShieldAlertIcon, ShieldBanIcon, ShieldCheckIcon, UsersIcon } from "lucide-react"
import { StatCard } from "@/components/common/StatCard"
import { useAdminUserKpiCounts } from "@/features/admin-users/adminUsers.resource"

function formatCount(value: number | undefined) {
  return typeof value === "number" ? value.toLocaleString("vi-VN") : "—"
}

export function UserKpiCards() {
  const { totalUsers, activeClients, inactiveClients, bannedClients, isLoading } =
    useAdminUserKpiCounts()

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Tổng tài khoản"
        value={formatCount(totalUsers)}
        hint="Tất cả CLIENT & ADMIN"
        icon={UsersIcon}
        loading={isLoading}
        accent="primary"
      />
      <StatCard
        label="Client hoạt động"
        value={formatCount(activeClients)}
        hint="Trạng thái ACTIVE"
        icon={ShieldCheckIcon}
        loading={isLoading}
        accent="success"
      />
      <StatCard
        label="Ngừng hoạt động"
        value={formatCount(inactiveClients)}
        hint="Client trạng thái INACTIVE"
        icon={ShieldAlertIcon}
        loading={isLoading}
        accent="warning"
      />
      <StatCard
        label="Tài khoản đã khóa"
        value={formatCount(bannedClients)}
        hint="Client trạng thái BANNED"
        icon={ShieldBanIcon}
        loading={isLoading}
        accent="info"
      />
    </div>
  )
}
