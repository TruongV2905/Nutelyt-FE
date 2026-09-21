import logoSrc from "@/assests/Logo.png"
import { cn } from "cn"

interface LogoProps {
  className?: string
  withLabel?: boolean
}

export function Logo({ className, withLabel = true }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <img src={logoSrc} alt="Nutelyt" className="size-8 rounded-md object-contain" />
      {withLabel && (
        <span className="text-base font-semibold tracking-tight text-current">
          Nutelyt <span className="font-normal opacity-70">Admin</span>
        </span>
      )}
    </div>
  )
}
