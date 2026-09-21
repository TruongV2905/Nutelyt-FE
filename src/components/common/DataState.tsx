import type { ComponentType, ReactNode } from "react"
import { AlertTriangleIcon, InboxIcon } from "lucide-react"

interface StateBlockProps {
  icon?: ComponentType<{ className?: string }>
  title: string
  description?: string
  action?: ReactNode
}

function StateBlock({ icon: Icon = InboxIcon, title, description, action }: StateBlockProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="size-5" />
      </div>
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action}
    </div>
  )
}

export function EmptyState(props: Omit<StateBlockProps, "icon"> & { icon?: StateBlockProps["icon"] }) {
  return <StateBlock icon={InboxIcon} {...props} />
}

export function ErrorState({
  description = "Đã có lỗi xảy ra, vui lòng thử lại.",
  ...props
}: Omit<StateBlockProps, "icon">) {
  return <StateBlock icon={AlertTriangleIcon} description={description} {...props} />
}
