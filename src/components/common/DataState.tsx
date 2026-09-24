import type { ComponentType, ReactNode } from "react"
import { AlertTriangleIcon } from "lucide-react"
import mascotIcon from "@/assests/linh-vat-robot-nutelyt.jpg"

interface StateBlockProps {
  icon?: ComponentType<{ className?: string }>
  image?: string
  title: string
  description?: string
  action?: ReactNode
}

function StateBlock({ icon: Icon, image, title, description, action }: StateBlockProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      {image ? (
        <img
          src={image}
          alt=""
          className="size-14 rounded-full object-cover shadow-sm ring-4 ring-muted"
        />
      ) : (
        <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
          {Icon && <Icon className="size-5" />}
        </div>
      )}
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action}
    </div>
  )
}

export function EmptyState(props: Omit<StateBlockProps, "icon" | "image">) {
  return <StateBlock image={mascotIcon} {...props} />
}

export function ErrorState({
  description = "Đã có lỗi xảy ra, vui lòng thử lại.",
  ...props
}: Omit<StateBlockProps, "icon">) {
  return <StateBlock icon={AlertTriangleIcon} description={description} {...props} />
}
