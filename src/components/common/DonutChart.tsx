import { useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "cn"

export interface DonutSegment {
  key: string
  label: string
  value: number
  percentage?: number
  color: string
  detail?: string
}

interface DonutChartProps {
  title: string
  description?: string
  segments: DonutSegment[]
  centerLabel?: string
  centerValue?: string
  valueFormatter?: (value: number) => string
  loading?: boolean
  emptyText?: string
  className?: string
}

const SIZE = 180
const STROKE_WIDTH = 26
const RADIUS = (SIZE - STROKE_WIDTH) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function DonutChart({
  title,
  description,
  segments,
  centerLabel = "Tổng",
  centerValue,
  valueFormatter = (v) => v.toLocaleString("vi-VN"),
  loading = false,
  emptyText = "Chưa có dữ liệu",
  className,
}: DonutChartProps) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)

  const total = useMemo(
    () => segments.reduce((sum, seg) => sum + Math.max(0, seg.value), 0),
    [segments],
  )

  const arcs = useMemo(() => {
    if (total <= 0) return []
    let cumulativeFraction = 0
    return segments
      .filter((seg) => seg.value > 0)
      .map((seg) => {
        const fraction = seg.value / total
        const dashLength = fraction * CIRCUMFERENCE
        const dashOffset = -cumulativeFraction * CIRCUMFERENCE
        cumulativeFraction += fraction
        const computedPct = seg.percentage ?? Math.round(fraction * 10000) / 100
        return {
          ...seg,
          fraction,
          computedPct,
          dashArray: `${dashLength} ${CIRCUMFERENCE}`,
          dashOffset,
        }
      })
  }, [segments, total])

  const hoveredSegment = arcs.find((a) => a.key === hoveredKey)

  return (
    <Card className={cn("border-secondary/30 shadow-sm transition-shadow hover:shadow-md", className)}>
      <CardHeader className="border-b border-secondary/20">
        <CardTitle className="text-base font-bold">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="@container pt-6">
        {loading ? (
          <div className="flex h-52 items-center justify-center">
            <p className="text-sm text-muted-foreground">Đang tải dữ liệu...</p>
          </div>
        ) : total <= 0 ? (
          <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20">
            <p className="text-sm text-muted-foreground">{emptyText}</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 @[420px]:flex-row @[420px]:items-center">
            <div className="relative shrink-0">
              <svg
                width={SIZE}
                height={SIZE}
                viewBox={`0 0 ${SIZE} ${SIZE}`}
                role="img"
                aria-label={title}
              >
                <circle
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={STROKE_WIDTH}
                  className="text-muted/40"
                />
                <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
                  {arcs.map((arc) => {
                    const isHovered = hoveredKey === arc.key
                    return (
                      <circle
                        key={arc.key}
                        cx={SIZE / 2}
                        cy={SIZE / 2}
                        r={RADIUS}
                        fill="none"
                        stroke={arc.color}
                        strokeWidth={isHovered ? STROKE_WIDTH + 4 : STROKE_WIDTH}
                        strokeDasharray={arc.dashArray}
                        strokeDashoffset={arc.dashOffset}
                        opacity={hoveredKey && !isHovered ? 0.5 : 1}
                        className="cursor-pointer transition-all duration-150"
                        onMouseEnter={() => setHoveredKey(arc.key)}
                        onMouseLeave={() => setHoveredKey(null)}
                      >
                        <title>{`${arc.label}: ${valueFormatter(arc.value)} (${arc.computedPct.toFixed(1)}%)`}</title>
                      </circle>
                    )
                  })}
                </g>
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                <span className="truncate text-[11px] font-medium text-muted-foreground max-w-full">
                  {hoveredSegment ? hoveredSegment.label : centerLabel}
                </span>
                <span className="mt-0.5 truncate text-sm font-bold text-foreground max-w-full">
                  {hoveredSegment
                    ? `${hoveredSegment.computedPct.toFixed(1)}%`
                    : centerValue ?? valueFormatter(total)}
                </span>
              </div>
            </div>

            <div className="w-full flex-1 space-y-2.5">
              {segments.map((seg) => {
                const pct =
                  seg.percentage ?? (total > 0 ? Math.round((seg.value / total) * 10000) / 100 : 0)
                const isHovered = hoveredKey === seg.key
                return (
                  <div
                    key={seg.key}
                    onMouseEnter={() => seg.value > 0 && setHoveredKey(seg.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-lg border border-transparent px-2.5 py-1.5 text-xs transition-colors",
                      isHovered && "border-border bg-muted/50",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{seg.label}</p>
                        {seg.detail && (
                          <p className="truncate text-[11px] text-muted-foreground">{seg.detail}</p>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-semibold text-foreground">{valueFormatter(seg.value)}</p>
                      <p className="text-[11px] text-muted-foreground">{pct.toFixed(1)}%</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
