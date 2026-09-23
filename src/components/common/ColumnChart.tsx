import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface ColumnChartProps {
  title: string
  data: Array<{
    label: string
    value: number
  }>
  maxValue?: number
}

export function ColumnChart({ title, data, maxValue }: ColumnChartProps) {
  const max = maxValue || Math.max(...data.map((d) => d.value), 1)
  const chartHeight = 220
  const chartWidth = Math.max(300, data.length * 80)
  const barWidth = 50
  const spacing = 30

  return (
    <Card className="border-secondary/20">
      <CardHeader>
        <CardTitle className="text-base font-bold">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-lg bg-gradient-to-b from-primary/5 to-transparent p-4">
          <svg width={chartWidth + 60} height={chartHeight + 60} className="mx-auto drop-shadow-sm">
            {/* Y-axis */}
            <line x1="40" y1="10" x2="40" y2={chartHeight + 10} stroke="currentColor" strokeWidth="1" opacity="0.2" />
            {/* X-axis */}
            <line x1="40" y1={chartHeight + 10} x2={chartWidth + 50} y2={chartHeight + 10} stroke="currentColor" strokeWidth="1" opacity="0.2" />

            {/* Grid lines and labels */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => (
              <g key={`grid-${idx}`}>
                <line
                  x1="40"
                  y1={chartHeight + 10 - chartHeight * ratio}
                  x2={chartWidth + 50}
                  y2={chartHeight + 10 - chartHeight * ratio}
                  stroke="currentColor"
                  strokeWidth="1"
                  opacity="0.1"
                />
                <text
                  x="35"
                  y={chartHeight + 15 - chartHeight * ratio}
                  textAnchor="end"
                  fontSize="12"
                  fill="currentColor"
                  opacity="0.6"
                >
                  {Math.round(max * ratio).toLocaleString()}
                </text>
              </g>
            ))}

            {/* Bars */}
            {data.map((item, idx) => {
              const barHeight = (item.value / max) * chartHeight
              const x = 50 + idx * (barWidth + spacing)
              const y = chartHeight + 10 - barHeight

              return (
                <g key={`bar-${idx}`} className="group cursor-pointer">
                  <defs>
                    <linearGradient id={`gradient-${idx}`} x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="rgb(39, 174, 96)" stopOpacity="1" />
                      <stop offset="100%" stopColor="rgb(0, 109, 55)" stopOpacity="0.8" />
                    </linearGradient>
                  </defs>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    fill={`url(#gradient-${idx})`}
                    rx="4"
                    className="transition-all group-hover:brightness-110"
                  />
                  <text
                    x={x + barWidth / 2}
                    y={chartHeight + 35}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="500"
                    fill="currentColor"
                    opacity="0.8"
                  >
                    {item.label}
                  </text>
                  <title>{`${item.label}: ${item.value.toLocaleString()}`}</title>
                </g>
              )
            })}
          </svg>
        </div>
      </CardContent>
    </Card>
  )
}
