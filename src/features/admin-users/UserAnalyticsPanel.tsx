import { useMemo } from "react"
import {
  ActivityIcon,
  BotIcon,
  CalendarClockIcon,
  CrownIcon,
  MessageSquareTextIcon,
  SparklesIcon,
  UtensilsCrossedIcon,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/common/DataState"
import { StatCard } from "@/components/common/StatCard"
import { UserUsageCharts } from "@/components/common/UserUsageCharts"
import { getApiErrorMessage } from "@/hooks/userAPI"
import { useAdminUserDetail } from "@/features/admin-users/adminUsers.resource"
import type { Gender, MembershipPlanCode, UserStatus } from "@/types/user.type"
import { formatMoney } from "@/utils/formatMoney"
import { formatDateTimeVietnam } from "@/utils/timeFeature"
import { cn } from "cn"

const DAYS_OPTIONS = [7, 14, 30, 60, 90] as const

const PLAN_LABEL: Record<MembershipPlanCode, string> = {
  BASIC: "Basic (Miễn phí)",
  PREMIUM_MONTHLY: "Premium Tháng",
  PREMIUM_YEARLY: "Premium Năm",
}

const PLAN_VARIANT: Record<MembershipPlanCode, "outline" | "info" | "success"> = {
  BASIC: "outline",
  PREMIUM_MONTHLY: "info",
  PREMIUM_YEARLY: "success",
}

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

const GENDER_LABEL: Record<Gender, string> = {
  MALE: "Nam",
  FEMALE: "Nữ",
  OTHER: "Khác",
}

interface UserAnalyticsPanelProps {
  userId: string
  days: number
  onDaysChange: (days: number) => void
  headerActions?: React.ReactNode
}

export function UserAnalyticsPanel({
  userId,
  days,
  onDaysChange,
  headerActions,
}: UserAnalyticsPanelProps) {
  const detailQuery = useAdminUserDetail(userId, days)
  const detail = detailQuery.data?.result

  const errorInfo = useMemo(() => {
    if (!detailQuery.isError) return null
    const status = detailQuery.error?.response?.status
    if (status === 404) {
      return {
        title: "Không tìm thấy người dùng",
        description: "Tài khoản này không tồn tại hoặc đã bị xóa khỏi hệ thống.",
      }
    }
    if (status === 403) {
      return {
        title: "Không có quyền truy cập",
        description: "Chỉ tài khoản ADMIN đang hoạt động mới có thể xem thống kê người dùng.",
      }
    }
    return {
      title: "Không tải được thống kê người dùng",
      description: getApiErrorMessage(detailQuery.error, "Vui lòng thử lại sau."),
    }
  }, [detailQuery.error, detailQuery.isError])

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <Skeleton className="h-72 w-full rounded-xl" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  if (errorInfo || !detail) {
    return (
      <Card>
        <CardContent className="py-6">
          <ErrorState
            title={errorInfo?.title ?? "Không tải được dữ liệu"}
            description={errorInfo?.description}
          />
        </CardContent>
      </Card>
    )
  }

  const { membership, appUsage, aiChatUsage, usageChart } = detail

  return (
    <div className="space-y-5">
      {/* Hồ sơ user & bộ chọn khoảng ngày */}
      <Card className="border-secondary/30 shadow-sm">
        <CardContent className="flex flex-col gap-4 pt-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5 min-w-0">
            <Avatar className="size-14 shrink-0 ring-2 ring-primary/20">
              <AvatarImage
                src={detail.avatarUrl ?? undefined}
                alt={detail.fullName ?? detail.email}
              />
              <AvatarFallback className="text-base font-semibold">
                {(detail.fullName ?? detail.email).slice(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-bold text-foreground">
                  {detail.fullName || detail.email}
                </h2>
                <Badge variant={detail.role === "ADMIN" ? "info" : "outline"}>
                  {detail.role}
                </Badge>
                <Badge variant={STATUS_VARIANT[detail.status]}>
                  {STATUS_LABEL[detail.status]}
                </Badge>
                <Badge variant={PLAN_VARIANT[membership.currentPlan]}>
                  {PLAN_LABEL[membership.currentPlan]}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span>{detail.email}</span>
                {detail.code && <span className="font-mono">Mã: {detail.code}</span>}
                {detail.phone && <span>SĐT: {detail.phone}</span>}
                {detail.gender && <span>Giới tính: {GENDER_LABEL[detail.gender]}</span>}
                {detail.dateOfBirth && <span>Ngày sinh: {detail.dateOfBirth}</span>}
                <span>Tham gia: {formatDateTimeVietnam(detail.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-lg border border-secondary/20 bg-muted/40 p-1">
              {DAYS_OPTIONS.map((option) => (
                <Button
                  key={option}
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => onDaysChange(option)}
                  className={cn(
                    "h-7 rounded-md px-2.5 text-xs",
                    days === option && "bg-primary text-primary-foreground hover:bg-primary/90",
                  )}
                >
                  {option} ngày
                </Button>
              ))}
            </div>
            {headerActions}
          </div>
        </CardContent>
      </Card>

      {/* KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={`Gói ${PLAN_LABEL[membership.currentPlan]}`}
          value={formatMoney(membership.totalSpentVnd ?? 0)}
          hint={`${membership.totalPaidOrders ?? 0} đơn PAID · Giới hạn ${membership.dailyAiLimit ?? 0} AI/ngày`}
          icon={CrownIcon}
          accent="warning"
        />
        <StatCard
          label={`Hoạt động (${appUsage.windowDays} ngày)`}
          value={(appUsage.totalActivitiesInWindow ?? 0).toLocaleString("vi-VN")}
          hint={`${appUsage.activeDaysInWindow ?? 0}/${appUsage.windowDays} ngày active · TB ${(appUsage.averageActivitiesPerActiveDay ?? 0).toFixed(1)}/ngày`}
          icon={ActivityIcon}
          accent="primary"
        />
        <StatCard
          label="AI Chat & Hội thoại"
          value={(aiChatUsage.userMessagesInWindow ?? 0).toLocaleString("vi-VN")}
          hint={`Hôm nay: ${aiChatUsage.userMessagesToday ?? 0} · ${aiChatUsage.conversationsInWindow ?? 0}/${aiChatUsage.totalConversations ?? 0} hội thoại`}
          icon={MessageSquareTextIcon}
          accent="info"
        />
        <StatCard
          label="AI Generations & Tokens"
          value={(aiChatUsage.aiTokensInWindow ?? 0).toLocaleString("vi-VN")}
          hint={`${aiChatUsage.aiGenerationsInWindow ?? 0} lượt trong kỳ · Tổng ${(aiChatUsage.totalAiTokens ?? 0).toLocaleString("vi-VN")} tokens`}
          icon={BotIcon}
          accent="success"
        />
      </div>

      {/* Chi tiết 3 nhóm chỉ số: Membership, App Usage, AI Chat */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="border-secondary/25">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <CrownIcon className="size-4 text-amber-500" />
              Chi tiết Membership
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Gói hiện tại</span>
              <span className="font-semibold text-foreground">{PLAN_LABEL[membership.currentPlan]}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Hạn mức AI/ngày</span>
              <span className="font-semibold text-foreground">{membership.dailyAiLimit ?? 0} lượt</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Bắt đầu gói</span>
              <span className="font-medium text-foreground">
                {formatDateTimeVietnam(membership.subscriptionStartedAt)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Hết hạn gói</span>
              <span className="font-medium text-foreground">
                {formatDateTimeVietnam(membership.subscriptionExpiresAt)}
              </span>
            </div>
            <div className="flex justify-between gap-2 border-t border-border/50 pt-2">
              <span className="text-muted-foreground">Tổng đơn / Tổng chi</span>
              <span className="font-semibold text-primary">
                {membership.totalPaidOrders ?? 0} đơn · {formatMoney(membership.totalSpentVnd ?? 0)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-secondary/25">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <UtensilsCrossedIcon className="size-4 text-emerald-600" />
              Tần suất tính năng App ({appUsage.fromDate} → {appUsage.toDate})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">7 ngày gần nhất</span>
              <span className="font-semibold text-foreground">
                {appUsage.activeDaysLast7Days ?? 0} ngày hoạt động · TB {(appUsage.averageActiveDaysPerWeek ?? 0).toFixed(1)} ngày/tuần
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Nhật ký bữa ăn</span>
              <span className="font-semibold text-foreground">
                {appUsage.mealLogsInWindow ?? 0} trong kỳ (tổng {appUsage.totalMealLogs ?? 0})
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Phân tích món ăn</span>
              <span className="font-semibold text-foreground">
                {appUsage.foodAnalysesInWindow ?? 0} trong kỳ (tổng {appUsage.totalFoodAnalyses ?? 0})
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Điều chỉnh công thức</span>
              <span className="font-semibold text-foreground">
                {appUsage.recipeAdjustmentsInWindow ?? 0} trong kỳ (tổng {appUsage.totalRecipeAdjustments ?? 0})
              </span>
            </div>
            <div className="flex justify-between gap-2 border-t border-border/50 pt-2">
              <span className="text-muted-foreground flex items-center gap-1">
                <CalendarClockIcon className="size-3.5" /> Hoạt động cuối
              </span>
              <span className="font-medium text-foreground">
                {formatDateTimeVietnam(appUsage.lastActiveAt)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-secondary/25">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <SparklesIcon className="size-4 text-indigo-500" />
              Thống kê AI Chat &amp; Token
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Tin nhắn user / Assistant</span>
              <span className="font-semibold text-foreground">
                {aiChatUsage.totalUserMessages ?? 0} / {aiChatUsage.totalAssistantMessages ?? 0}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Số ngày chat trong kỳ</span>
              <span className="font-semibold text-foreground">
                {aiChatUsage.chatActiveDaysInWindow ?? 0} ngày (TB {(aiChatUsage.averageUserMessagesPerChatDay ?? 0).toFixed(1)} tin/ngày)
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Lượt AI generation</span>
              <span className="font-semibold text-foreground">
                {aiChatUsage.aiGenerationsInWindow ?? 0} trong kỳ (tổng {aiChatUsage.totalAiGenerations ?? 0})
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Tokens tiêu thụ</span>
              <span className="font-semibold text-foreground">
                {(aiChatUsage.aiTokensInWindow ?? 0).toLocaleString("vi-VN")} trong kỳ (tổng{" "}
                {(aiChatUsage.totalAiTokens ?? 0).toLocaleString("vi-VN")})
              </span>
            </div>
            <div className="flex justify-between gap-2 border-t border-border/50 pt-2">
              <span className="text-muted-foreground">Chat gần nhất</span>
              <span className="font-medium text-foreground">
                {formatDateTimeVietnam(aiChatUsage.lastChatAt)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 5 biểu đồ từ usageChart */}
      <UserUsageCharts usageChart={usageChart} />
    </div>
  )
}
