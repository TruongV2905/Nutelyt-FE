import { useId, useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DonutChart, type DonutSegment } from "@/components/common/DonutChart"
import type {
  AdminUserUsageChart,
  DailyUsagePoint,
  FeatureCode,
  HourlyUsagePoint,
  WeekdayUsagePoint,
} from "@/types/admin.type"

const FEATURE_SERIES = [
  { key: "chatMessages", code: "AI_CHAT" as FeatureCode, label: "AI Chat", color: "#6366f1" },
  { key: "mealLogs", code: "MEAL_LOG" as FeatureCode, label: "Nhật ký bữa ăn", color: "#10b981" },
  { key: "foodAnalyses", code: "FOOD_ANALYSIS" as FeatureCode, label: "Phân tích món", color: "#f59e0b" },
  {
    key: "recipeAdjustments",
    code: "RECIPE_ADJUSTMENT" as FeatureCode,
    label: "Điều chỉnh công thức",
    color: "#ec4899",
  },
] as const

const FEATURE_COLOR_MAP: Record<FeatureCode, string> = {
  AI_CHAT: "#6366f1",
  MEAL_LOG: "#10b981",
  FOOD_ANALYSIS: "#f59e0b",
  RECIPE_ADJUSTMENT: "#ec4899",
}

const DAY_OF_WEEK_VI: Record<string, string> = {
  MONDAY: "Thứ 2",
  TUESDAY: "Thứ 3",
  WEDNESDAY: "Thứ 4",
  THURSDAY: "Thứ 5",
  FRIDAY: "Thứ 6",
  SATURDAY: "Thứ 7",
  SUNDAY: "Chủ nhật",
}

function formatCompactCount(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`
  return String(Math.round(value))
}

function getNiceMax(rawMax: number) {
  if (rawMax <= 4) return 4
  if (rawMax <= 8) return 8
  return Math.ceil(rawMax / 4) * 4
}

interface StackedPoint {
  key: string
  label: string
  tooltipTitle: string
  chatMessages: number
  mealLogs: number
  foodAnalyses: number
  recipeAdjustments: number
  totalActivities: number
}

function StackedActivityBarChart({
  title,
  description,
  points,
  maxVisibleLabels = 10,
  emptyText = "Chưa có dữ liệu hoạt động",
}: {
  title: string
  description?: string
  points: StackedPoint[]
  maxVisibleLabels?: number
  emptyText?: string
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const width = 640
  const height = 230
  const padLeft = 40
  const padRight = 12
  const padTop = 16
  const padBottom = 28
  const innerWidth = width - padLeft - padRight
  const innerHeight = height - padTop - padBottom

  const maxTotal = useMemo(
    () => getNiceMax(Math.max(...points.map((p) => p.totalActivities ?? 0), 0)),
    [points],
  )
  const hasAnyActivity = useMemo(
    () => points.some((p) => p.totalActivities > 0),
    [points],
  )

  const slotWidth = points.length > 0 ? innerWidth / points.length : 0
  const barWidth = Math.max(4, Math.min(36, slotWidth * 0.6))
  const labelStep = Math.max(1, Math.ceil(points.length / maxVisibleLabels))
  const hovered = hoverIdx !== null ? points[hoverIdx] : null

  return (
    <Card className="border-secondary/30 shadow-sm transition-shadow hover:shadow-md">
      <CardHeader className="border-b border-secondary/20">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base font-bold">{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          {hovered && (
            <div className="rounded-lg border border-border bg-muted/60 px-2.5 py-1 text-xs">
              <span className="font-semibold text-foreground">{hovered.tooltipTitle}:</span>{" "}
              <span className="font-bold text-primary">{hovered.totalActivities}</span> hoạt động
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-5">
        {points.length === 0 || !hasAnyActivity ? (
          <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20">
            <p className="text-sm text-muted-foreground">{emptyText}</p>
          </div>
        ) : (
          <>
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label={title}>
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padTop + innerHeight * (1 - ratio)
                const tickVal = Math.round(maxTotal * ratio)
                return (
                  <g key={ratio}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="currentColor"
                      strokeWidth="1"
                      opacity={ratio === 0 ? 0.18 : 0.07}
                      strokeDasharray={ratio === 0 ? "0" : "4"}
                    />
                    <text
                      x={padLeft - 6}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize="10"
                      fill="currentColor"
                      opacity="0.6"
                    >
                      {formatCompactCount(tickVal)}
                    </text>
                  </g>
                )
              })}

              {points.map((point, idx) => {
                const x = padLeft + idx * slotWidth + (slotWidth - barWidth) / 2
                const isHovered = hoverIdx === idx
                let currentBottomY = padTop + innerHeight

                return (
                  <g
                    key={point.key}
                    onMouseEnter={() => setHoverIdx(idx)}
                    onMouseLeave={() => setHoverIdx(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={padLeft + idx * slotWidth}
                      y={padTop}
                      width={slotWidth}
                      height={innerHeight}
                      fill="currentColor"
                      opacity={isHovered ? 0.05 : 0}
                    />
                    {FEATURE_SERIES.map((series) => {
                      const val = point[series.key] ?? 0
                      if (val <= 0) return null
                      const segH = (val / maxTotal) * innerHeight
                      const segY = currentBottomY - segH
                      currentBottomY = segY
                      return (
                        <rect
                          key={series.key}
                          x={x}
                          y={segY}
                          width={barWidth}
                          height={Math.max(segH, 1)}
                          fill={series.color}
                          opacity={hoverIdx !== null && !isHovered ? 0.55 : 0.95}
                          rx="1.5"
                        />
                      )
                    })}
                    {(idx % labelStep === 0 || idx === points.length - 1) && (
                      <text
                        x={x + barWidth / 2}
                        y={height - 8}
                        textAnchor="middle"
                        fontSize="10"
                        fill="currentColor"
                        opacity={isHovered ? 1 : 0.65}
                        fontWeight={isHovered ? "600" : "400"}
                      >
                        {point.label}
                      </text>
                    )}
                    <title>
                      {`${point.tooltipTitle}\nTổng: ${point.totalActivities}\nAI Chat: ${point.chatMessages} · Nhật ký: ${point.mealLogs} · Phân tích: ${point.foodAnalyses} · Công thức: ${point.recipeAdjustments}`}
                    </title>
                  </g>
                )
              })}
            </svg>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/40 pt-3 text-xs text-muted-foreground">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                {FEATURE_SERIES.map((s) => (
                  <span key={s.key} className="inline-flex items-center gap-1.5">
                    <span className="size-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
                    {s.label}
                    {hovered && (
                      <span className="font-semibold text-foreground">({hovered[s.key]})</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

function AiUsageDualAxisChart({ dailySeries }: { dailySeries: DailyUsagePoint[] }) {
  const gradId = useId()
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const width = 640
  const height = 230
  const padLeft = 40
  const padRight = 48
  const padTop = 16
  const padBottom = 28
  const innerWidth = width - padLeft - padRight
  const innerHeight = height - padTop - padBottom

  const maxGenerations = useMemo(
    () => getNiceMax(Math.max(...dailySeries.map((d) => d.aiGenerations ?? 0), 0)),
    [dailySeries],
  )
  const maxTokens = useMemo(
    () => getNiceMax(Math.max(...dailySeries.map((d) => d.aiTokens ?? 0), 0)),
    [dailySeries],
  )
  const hasAnyAi = useMemo(
    () => dailySeries.some((d) => d.aiGenerations > 0 || d.aiTokens > 0),
    [dailySeries],
  )

  const slotWidth = dailySeries.length > 0 ? innerWidth / dailySeries.length : 0
  const barWidth = Math.max(4, Math.min(26, slotWidth * 0.48))
  const labelStep = Math.max(1, Math.ceil(dailySeries.length / 10))

  const tokenLinePath = useMemo(() => {
    if (dailySeries.length === 0) return ""
    return dailySeries
      .map((d, idx) => {
        const cx = padLeft + idx * slotWidth + slotWidth / 2
        const cy = padTop + innerHeight - (d.aiTokens / maxTokens) * innerHeight
        return `${idx === 0 ? "M" : "L"} ${cx.toFixed(1)} ${cy.toFixed(1)}`
      })
      .join(" ")
  }, [dailySeries, innerHeight, maxTokens, padLeft, padTop, slotWidth])

  const hovered = hoverIdx !== null ? dailySeries[hoverIdx] : null

  return (
    <Card className="border-secondary/30 shadow-sm transition-shadow hover:shadow-md">
      <CardHeader className="border-b border-secondary/20">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base font-bold">Mức độ sử dụng AI &amp; Token theo ngày</CardTitle>
            <CardDescription>
              Trục trái: lượt AI generation · Trục phải: tổng token tiêu thụ
            </CardDescription>
          </div>
          {hovered && (
            <div className="rounded-lg border border-border bg-muted/60 px-2.5 py-1 text-xs">
              <span className="font-semibold">{hovered.label}:</span>{" "}
              <span className="font-semibold text-indigo-600">{hovered.aiGenerations} lượt</span>
              {" · "}
              <span className="font-semibold text-amber-600">
                {hovered.aiTokens.toLocaleString("vi-VN")} tokens
              </span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-5">
        {dailySeries.length === 0 || !hasAnyAi ? (
          <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20">
            <p className="text-sm text-muted-foreground">Chưa có dữ liệu sử dụng AI</p>
          </div>
        ) : (
          <>
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full"
              role="img"
              aria-label="Mức độ sử dụng AI và Token theo ngày"
            >
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.35" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padTop + innerHeight * (1 - ratio)
                return (
                  <g key={ratio}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="currentColor"
                      strokeWidth="1"
                      opacity={ratio === 0 ? 0.18 : 0.07}
                      strokeDasharray={ratio === 0 ? "0" : "4"}
                    />
                    <text
                      x={padLeft - 6}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize="10"
                      fill="#6366f1"
                      opacity="0.85"
                    >
                      {formatCompactCount(maxGenerations * ratio)}
                    </text>
                    <text
                      x={width - padRight + 6}
                      y={y + 3.5}
                      textAnchor="start"
                      fontSize="10"
                      fill="#d97706"
                      opacity="0.85"
                    >
                      {formatCompactCount(maxTokens * ratio)}
                    </text>
                  </g>
                )
              })}

              {dailySeries.map((d, idx) => {
                const barH = (d.aiGenerations / maxGenerations) * innerHeight
                const x = padLeft + idx * slotWidth + (slotWidth - barWidth) / 2
                const y = padTop + innerHeight - barH
                const isHovered = hoverIdx === idx
                return (
                  <rect
                    key={`bar-${d.date}`}
                    x={x}
                    y={y}
                    width={barWidth}
                    height={Math.max(barH, d.aiGenerations > 0 ? 2 : 0)}
                    fill={`url(#${gradId})`}
                    rx="2"
                    opacity={hoverIdx !== null && !isHovered ? 0.45 : 0.9}
                  />
                )
              })}

              {tokenLinePath && (
                <path
                  d={tokenLinePath}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {dailySeries.map((d, idx) => {
                const cx = padLeft + idx * slotWidth + slotWidth / 2
                const cy = padTop + innerHeight - (d.aiTokens / maxTokens) * innerHeight
                const isHovered = hoverIdx === idx
                return (
                  <g
                    key={`dot-${d.date}`}
                    onMouseEnter={() => setHoverIdx(idx)}
                    onMouseLeave={() => setHoverIdx(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={padLeft + idx * slotWidth}
                      y={padTop}
                      width={slotWidth}
                      height={innerHeight}
                      fill="transparent"
                    />
                    {(d.aiTokens > 0 || isHovered) && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isHovered ? 4.5 : 2.8}
                        fill="#f59e0b"
                        stroke="var(--card)"
                        strokeWidth="1.5"
                      />
                    )}
                    {(idx % labelStep === 0 || idx === dailySeries.length - 1) && (
                      <text
                        x={cx}
                        y={height - 8}
                        textAnchor="middle"
                        fontSize="10"
                        fill="currentColor"
                        opacity={isHovered ? 1 : 0.65}
                      >
                        {d.label}
                      </text>
                    )}
                    <title>
                      {`${d.date} (${DAY_OF_WEEK_VI[d.dayOfWeek] ?? d.dayOfWeek}): ${d.aiGenerations} lượt AI · ${d.aiTokens.toLocaleString("vi-VN")} tokens`}
                    </title>
                  </g>
                )
              })}
            </svg>

            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-border/40 pt-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-indigo-500" />
                Lượt AI generation (trái)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 rounded-full bg-amber-500" />
                AI Tokens tiêu thụ (phải)
              </span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

function HourlyActivityChart({ hourlySeries }: { hourlySeries: HourlyUsagePoint[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const width = 640
  const height = 220
  const padLeft = 36
  const padRight = 12
  const padTop = 16
  const padBottom = 28
  const innerWidth = width - padLeft - padRight
  const innerHeight = height - padTop - padBottom

  const maxVal = useMemo(
    () =>
      getNiceMax(
        Math.max(
          ...hourlySeries.map((h) => Math.max(h.totalActivities ?? 0, h.chatMessages ?? 0)),
          0,
        ),
      ),
    [hourlySeries],
  )
  const hasAny = useMemo(
    () => hourlySeries.some((h) => h.totalActivities > 0 || h.chatMessages > 0),
    [hourlySeries],
  )
  const peakHour = useMemo(() => {
    if (!hasAny || hourlySeries.length === 0) return null
    return hourlySeries.reduce((best, cur) =>
      cur.totalActivities > best.totalActivities ? cur : best,
    )
  }, [hasAny, hourlySeries])

  const slotWidth = hourlySeries.length > 0 ? innerWidth / hourlySeries.length : 0
  const barWidth = Math.max(3, slotWidth * 0.42)
  const hovered = hoverIdx !== null ? hourlySeries[hoverIdx] : null

  return (
    <Card className="border-secondary/30 shadow-sm transition-shadow hover:shadow-md">
      <CardHeader className="border-b border-secondary/20">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base font-bold">Khung giờ hoạt động trong ngày</CardTitle>
            <CardDescription>24 khung giờ theo Asia/Ho_Chi_Minh (00:00 → 23:00)</CardDescription>
          </div>
          {peakHour && (
            <Badge variant="info" className="font-medium">
              Cao điểm: {peakHour.label} ({peakHour.totalActivities})
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-5">
        {hourlySeries.length === 0 || !hasAny ? (
          <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20">
            <p className="text-sm text-muted-foreground">Chưa có dữ liệu theo giờ</p>
          </div>
        ) : (
          <>
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full"
              role="img"
              aria-label="Khung giờ hoạt động trong ngày"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padTop + innerHeight * (1 - ratio)
                return (
                  <g key={ratio}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="currentColor"
                      strokeWidth="1"
                      opacity={ratio === 0 ? 0.18 : 0.07}
                      strokeDasharray={ratio === 0 ? "0" : "4"}
                    />
                    <text
                      x={padLeft - 6}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize="10"
                      fill="currentColor"
                      opacity="0.6"
                    >
                      {formatCompactCount(maxVal * ratio)}
                    </text>
                  </g>
                )
              })}

              {hourlySeries.map((h, idx) => {
                const slotX = padLeft + idx * slotWidth
                const totalH = (h.totalActivities / maxVal) * innerHeight
                const chatH = (h.chatMessages / maxVal) * innerHeight
                const x1 = slotX + (slotWidth - barWidth * 2 - 1) / 2
                const x2 = x1 + barWidth + 1
                const isHovered = hoverIdx === idx

                return (
                  <g
                    key={h.hour}
                    onMouseEnter={() => setHoverIdx(idx)}
                    onMouseLeave={() => setHoverIdx(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={slotX}
                      y={padTop}
                      width={slotWidth}
                      height={innerHeight}
                      fill="currentColor"
                      opacity={isHovered ? 0.06 : 0}
                    />
                    <rect
                      x={x1}
                      y={padTop + innerHeight - totalH}
                      width={barWidth}
                      height={Math.max(totalH, h.totalActivities > 0 ? 2 : 0)}
                      fill="#3b82f6"
                      rx="1.5"
                      opacity={hoverIdx !== null && !isHovered ? 0.45 : 0.95}
                    />
                    <rect
                      x={x2}
                      y={padTop + innerHeight - chatH}
                      width={barWidth}
                      height={Math.max(chatH, h.chatMessages > 0 ? 2 : 0)}
                      fill="#8b5cf6"
                      rx="1.5"
                      opacity={hoverIdx !== null && !isHovered ? 0.45 : 0.95}
                    />
                    {idx % 3 === 0 && (
                      <text
                        x={slotX + slotWidth / 2}
                        y={height - 8}
                        textAnchor="middle"
                        fontSize="10"
                        fill="currentColor"
                        opacity={isHovered ? 1 : 0.65}
                      >
                        {h.label}
                      </text>
                    )}
                    <title>
                      {`${h.label}: ${h.totalActivities} tổng hoạt động · ${h.chatMessages} tin nhắn AI`}
                    </title>
                  </g>
                )
              })}
            </svg>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/40 pt-3 text-xs text-muted-foreground">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-blue-500" />
                  Tổng hoạt động
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-violet-500" />
                  Tin nhắn AI
                </span>
              </div>
              {hovered && (
                <span>
                  <span className="font-semibold text-foreground">{hovered.label}:</span>{" "}
                  {hovered.totalActivities} hoạt động · {hovered.chatMessages} tin nhắn AI
                </span>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

interface UserUsageChartsProps {
  usageChart: AdminUserUsageChart
}

export function UserUsageCharts({ usageChart }: UserUsageChartsProps) {
  const dailyPoints: StackedPoint[] = useMemo(
    () =>
      (usageChart.dailySeries ?? []).map((d) => ({
        key: d.date,
        label: d.label,
        tooltipTitle: `${d.date} (${DAY_OF_WEEK_VI[d.dayOfWeek] ?? d.dayOfWeek})`,
        chatMessages: d.chatMessages ?? 0,
        mealLogs: d.mealLogs ?? 0,
        foodAnalyses: d.foodAnalyses ?? 0,
        recipeAdjustments: d.recipeAdjustments ?? 0,
        totalActivities: d.totalActivities ?? 0,
      })),
    [usageChart.dailySeries],
  )

  const weekdayPoints: StackedPoint[] = useMemo(
    () =>
      (usageChart.weekdaySeries ?? []).map((w: WeekdayUsagePoint) => ({
        key: w.dayOfWeek,
        label: w.label,
        tooltipTitle: DAY_OF_WEEK_VI[w.dayOfWeek] ?? w.label,
        chatMessages: w.chatMessages ?? 0,
        mealLogs: w.mealLogs ?? 0,
        foodAnalyses: w.foodAnalyses ?? 0,
        recipeAdjustments: w.recipeAdjustments ?? 0,
        totalActivities: w.totalActivities ?? 0,
      })),
    [usageChart.weekdaySeries],
  )

  const featureSegments: DonutSegment[] = useMemo(
    () =>
      (usageChart.featureBreakdown ?? []).map((f) => ({
        key: f.feature,
        label: f.label,
        value: f.count ?? 0,
        percentage: f.percentage ?? 0,
        color: FEATURE_COLOR_MAP[f.feature] ?? "#64748b",
      })),
    [usageChart.featureBreakdown],
  )

  const totalFeatureCount = useMemo(
    () => (usageChart.featureBreakdown ?? []).reduce((sum, item) => sum + (item.count ?? 0), 0),
    [usageChart.featureBreakdown],
  )

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <StackedActivityBarChart
          title={`Tần suất hoạt động theo ngày (${usageChart.windowDays} ngày)`}
          description={`${usageChart.fromDate} → ${usageChart.toDate} (${usageChart.timezone})`}
          points={dailyPoints}
          maxVisibleLabels={10}
        />

        <AiUsageDualAxisChart dailySeries={usageChart.dailySeries ?? []} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        <StackedActivityBarChart
          title="Thói quen theo thứ trong tuần"
          description="Tổng hợp hoạt động từ Thứ 2 đến Chủ nhật"
          points={weekdayPoints}
          maxVisibleLabels={7}
        />

        <HourlyActivityChart hourlySeries={usageChart.hourlySeries ?? []} />

        <DonutChart
          title="Tỷ trọng sử dụng tính năng"
          description="Phân bổ theo 4 tính năng chính"
          segments={totalFeatureCount === 0 ? [] : featureSegments}
          centerLabel="Hoạt động"
          centerValue={totalFeatureCount.toLocaleString("vi-VN")}
          emptyText="Chưa có dữ liệu"
          className="lg:col-span-2 2xl:col-span-1"
        />
      </div>
    </div>
  )
}
