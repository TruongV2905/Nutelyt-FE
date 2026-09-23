import type { ComponentType } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "cn"

interface StatCardProps {
  label: string
  value: string
  hint?: string
  icon: ComponentType<{ className?: string }>
  loading?: boolean
  accent?: "primary" | "info" | "warning" | "success"
}

const accentClass: Record<NonNullable<StatCardProps["accent"]>, string> = {
  primary: "bg-primary/10 text-primary",
  info: "bg-info/10 text-info",
  warning: "bg-warning/15 text-warning-foreground",
  success: "bg-success/10 text-success",
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  loading = false,
  accent = "primary",
}: StatCardProps) {
  return (
    <Card className="transition-all hover:shadow-md hover:border-primary/30">
      <CardContent className="flex items-start justify-between gap-3 pt-6">
        <div className="min-w-0 space-y-2">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          {loading ? (
            <Skeleton className="h-8 w-32" />
          ) : (
            <p className="truncate text-3xl font-bold tracking-tight text-foreground">
              {value}
            </p>
          )}
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
        <div className={cn("flex size-12 shrink-0 items-center justify-center rounded-xl transition-transform hover:scale-110", accentClass[accent])}>
          <Icon className="size-5" />
        </div>
      </CardContent>
    </Card>
  )
}
