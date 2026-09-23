import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface ColumnChartProps {
  title: string
  data: Array<{
    label: string
    value: number
  }>
  maxValue?: number
  showValue?: boolean
  currency?: string
}

export function ColumnChart({
  title,
  data,
  maxValue,
  showValue = true,
  currency = "₫"
}: ColumnChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="border-secondary/20">
        <CardHeader>
          <CardTitle className="text-base font-bold">{title}</CardTitle>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center">
          <p className="text-sm text-muted-foreground">Không có dữ liệu</p>
        </CardContent>
      </Card>
    )
  }

  const max = maxValue || Math.max(...data.map((d) => d.value), 1)
  const chartHeight = 240
  const chartWidth = Math.max(400, data.length * 100)
  const barWidth = 60
  const spacing = 40
  const padding = 60

  const formatValue = (value: number) => {
    if (value >= 1000000) return (value / 1000000).toFixed(1) + "M"
    if (value >= 1000) return (value / 1000).toFixed(1) + "K"
    return Math.round(value).toString()
  }

  return (
    <Card className="border-secondary/20">
      <CardHeader>
        <CardTitle className="text-base font-bold">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-lg bg-gradient-to-b from-primary/5 to-transparent p-6">
          <svg
            width={chartWidth + padding}
            height={chartHeight + padding}
            className="mx-auto drop-shadow-sm"
            style={{ animation: "fadeIn 0.6s ease-in-out" }}
          >
            <defs>
              <style>
                {`
                  @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                  }
                  @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                  }
                  .chart-bar {
                    animation: slideUp 0.5s ease-out forwards;
                  }
                  .chart-bar:nth-child(1) { animation-delay: 0.1s; }
                  .chart-bar:nth-child(2) { animation-delay: 0.2s; }
                  .chart-bar:nth-child(3) { animation-delay: 0.3s; }
                  .chart-label {
                    animation: fadeIn 0.6s ease-in-out forwards;
                  }
                `}
              </style>

              {/* Gradients for each bar */}
              {data.map((_, idx) => (
                <linearGradient
                  key={`gradient-${idx}`}
                  id={`gradient-${idx}`}
                  x1="0%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity="1" />
                  <stop offset="100%" stopColor="var(--secondary)" stopOpacity="0.7" />
                </linearGradient>
              ))}
            </defs>

            {/* Y-axis */}
            <line
              x1={padding - 10}
              y1="20"
              x2={padding - 10}
              y2={chartHeight + 20}
              stroke="currentColor"
              strokeWidth="2"
              opacity="0.2"
            />

            {/* X-axis */}
            <line
              x1={padding - 10}
              y1={chartHeight + 20}
              x2={chartWidth + padding}
              y2={chartHeight + 20}
              stroke="currentColor"
              strokeWidth="2"
              opacity="0.2"
            />

            {/* Grid lines and Y-axis labels */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
              const yPos = chartHeight + 20 - chartHeight * ratio
              return (
                <g key={`grid-${idx}`}>
                  {/* Grid line */}
                  <line
                    x1={padding - 10}
                    y1={yPos}
                    x2={chartWidth + padding}
                    y2={yPos}
                    stroke="currentColor"
                    strokeWidth="1"
                    opacity={ratio === 0 ? "0.15" : "0.08"}
                    strokeDasharray={ratio === 0 ? "0" : "4"}
                  />

                  {/* Y-axis label */}
                  {ratio > 0 && (
                    <text
                      x={padding - 15}
                      y={yPos + 4}
                      textAnchor="end"
                      fontSize="12"
                      fontWeight="500"
                      fill="currentColor"
                      opacity="0.7"
                    >
                      {formatValue(Math.round(max * ratio))}
                    </text>
                  )}
                </g>
              )
            })}

            {/* Bars with labels and values */}
            {data.map((item, idx) => {
              const barHeight = (item.value / max) * chartHeight
              const x = padding + idx * (barWidth + spacing)
              const y = chartHeight + 20 - barHeight

              return (
                <g key={`bar-${idx}`} className="chart-bar">
                  {/* Bar */}
                  <g className="group cursor-pointer" style={{ isolation: "isolate" }}>
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      fill={`url(#gradient-${idx})`}
                      rx="6"
                      className="transition-all duration-300"
                      style={{
                        filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))",
                      }}
                    />

                    {/* Hover background */}
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      fill="white"
                      rx="6"
                      opacity="0"
                      className="transition-opacity duration-300 group-hover:opacity-10"
                    />
                  </g>

                  {/* Value label on top of bar */}
                  {showValue && (
                    <text
                      x={x + barWidth / 2}
                      y={y - 8}
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="700"
                      fill="currentColor"
                      className="group-hover:opacity-100 transition-opacity"
                      style={{ opacity: 0.9 }}
                    >
                      {formatValue(item.value)}
                    </text>
                  )}

                  {/* X-axis label */}
                  <text
                    x={x + barWidth / 2}
                    y={chartHeight + 40}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="500"
                    fill="currentColor"
                    opacity="0.8"
                    className="chart-label"
                  >
                    {item.label}
                  </text>

                  {/* Tooltip on hover */}
                  <title>{`${item.label}: ${item.value.toLocaleString()} ${currency}`}</title>
                </g>
              )
            })}
          </svg>
        </div>

        {/* Chart legend/info */}
        <div className="mt-4 pt-4 border-t border-border/30 flex items-center justify-between text-xs text-muted-foreground">
          <div>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-sm bg-primary opacity-80"></span>
              Doanh thu
            </span>
          </div>
          <div>
            <span className="font-medium">
              Tổng: {Math.round(data.reduce((sum, item) => sum + item.value, 0)).toLocaleString()} {currency}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
