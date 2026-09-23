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
  const chartHeight = 200
  const chartWidth = Math.max(300, data.length * 60)
  const barWidth = 40
  const spacing = 20

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <svg width={chartWidth + 60} height={chartHeight + 60} className="mx-auto">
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
                <g key={`bar-${idx}`}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    fill="rgb(39, 174, 96)"
                    rx="2"
                    className="transition-opacity hover:opacity-80"
                  />
                  <text
                    x={x + barWidth / 2}
                    y={chartHeight + 30}
                    textAnchor="middle"
                    fontSize="12"
                    fill="currentColor"
                    opacity="0.7"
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
