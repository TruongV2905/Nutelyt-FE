import { useId, useMemo, useState } from "react"
import moment from "moment"
import "moment-timezone"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatMoney } from "@/utils/formatMoney"

export type RevenueTrendGranularity = "DAY" | "MONTH" | "YEAR"

interface RevenueTrendPoint {
  date: string
  totalRevenue: number
  paidOrders: number
}

interface RevenueTrendChartProps {
  title: string
  data: RevenueTrendPoint[]
  granularity: RevenueTrendGranularity
  loading?: boolean
}

const VIETNAM_TIMEZONE = "Asia/Ho_Chi_Minh"

const AXIS_LABEL_FORMAT: Record<RevenueTrendGranularity, string> = {
  DAY: "DD/MM",
  MONTH: "MM/YYYY",
  YEAR: "YYYY",
}

const TOOLTIP_LABEL_FORMAT: Record<RevenueTrendGranularity, string> = {
  DAY: "DD/MM/YYYY",
  MONTH: "[Tháng] MM/YYYY",
  YEAR: "[Năm] YYYY",
}
const CHART_WIDTH = 640
const CHART_HEIGHT = 220
const PADDING_LEFT = 52
const PADDING_TOP = 16
const PADDING_BOTTOM = 28

function formatCompact(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}tr`
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`
  return Math.round(value).toString()
}

export function RevenueTrendChart({ title, data, granularity, loading = false }: RevenueTrendChartProps) {
  const gradientId = useId()
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const max = useMemo(() => Math.max(...data.map((d) => d.totalRevenue), 1), [data])
  const innerWidth = CHART_WIDTH - PADDING_LEFT
  const innerHeight = CHART_HEIGHT - PADDING_TOP - PADDING_BOTTOM
  const barGap = data.length > 0 ? innerWidth / data.length : 0
  const barWidth = Math.max(4, barGap * 0.55)
  // Tránh nhãn ngày chồng lên nhau khi khoảng thời gian dài (14/30 ngày): chỉ hiện
  // 1 nhãn trong mỗi cụm `labelStep` cột thay vì hiện tất cả.
  const labelStep = Math.max(1, Math.ceil(data.length / 10))

  const total = data.reduce((sum, d) => sum + d.totalRevenue, 0)
  const average = data.length > 0 ? total / data.length : 0

  return (
    <Card className="border-secondary/30 shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="border-b border-secondary/20">
        <CardTitle className="text-base font-bold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        {loading ? (
          <div className="flex h-56 items-center justify-center">
            <p className="text-sm text-muted-foreground">Đang tải dữ liệu...</p>
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-56 items-center justify-center">
            <p className="text-sm text-muted-foreground">Không có dữ liệu</p>
          </div>
        ) : (
          <>
            <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} className="w-full" role="img" aria-label={title}>
              <defs>
                <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity="1" />
                  <stop offset="100%" stopColor="var(--secondary)" stopOpacity="0.55" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = PADDING_TOP + innerHeight * (1 - ratio)
                return (
                  <g key={ratio}>
                    <line
                      x1={PADDING_LEFT}
                      y1={y}
                      x2={CHART_WIDTH}
                      y2={y}
                      stroke="currentColor"
                      strokeWidth="1"
                      opacity={ratio === 0 ? 0.15 : 0.06}
                      strokeDasharray={ratio === 0 ? "0" : "4"}
                    />
                    {ratio > 0 && (
                      <text x={PADDING_LEFT - 8} y={y + 4} textAnchor="end" fontSize="10" fill="currentColor" opacity="0.6">
                        {formatCompact(max * ratio)}
                      </text>
                    )}
                  </g>
                )
              })}

              {data.map((point, idx) => {
                const barHeight = (point.totalRevenue / max) * innerHeight
                const x = PADDING_LEFT + idx * barGap + (barGap - barWidth) / 2
                const y = PADDING_TOP + innerHeight - barHeight
                const isHovered = hoverIdx === idx

                return (
                  <g
                    key={point.date}
                    onMouseEnter={() => setHoverIdx(idx)}
                    onMouseLeave={() => setHoverIdx(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={Math.max(barHeight, 1)}
                      fill={`url(#${gradientId})`}
                      rx="3"
                      opacity={isHovered ? 1 : 0.9}
                    />
                    {idx % labelStep === 0 && (
                      <text x={x + barWidth / 2} y={CHART_HEIGHT - 8} textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.65">
                        {moment(point.date).tz(VIETNAM_TIMEZONE).format(AXIS_LABEL_FORMAT[granularity])}
                      </text>
                    )}
                    <title>
                      {`${moment(point.date).tz(VIETNAM_TIMEZONE).format(TOOLTIP_LABEL_FORMAT[granularity])}: ${formatMoney(point.totalRevenue)} · ${point.paidOrders} đơn`}
                    </title>
                  </g>
                )
              })}
            </svg>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/30 pt-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-primary opacity-80" />
                Doanh thu theo ngày
              </span>
              <span>
                Tổng: <span className="font-semibold text-foreground">{formatMoney(total)}</span>
                <span className="mx-1.5">·</span>
                TB/ngày: <span className="font-semibold text-foreground">{formatMoney(average)}</span>
              </span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
