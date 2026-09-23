import mainLogo from "@/assests/nutelyt-logo-chinh.jpg"
import textLogo from "@/assests/nutelyt-text-logo.jpg"
import mascotLogo from "@/assests/linh-vat-robot-nutelyt.jpg"
import { cn } from "cn"

interface LogoProps {
  className?: string
  withLabel?: boolean
  variant?: "main" | "text" | "compact"
}

export function Logo({ className, withLabel = true, variant = "main" }: LogoProps) {
  const logoMap = {
    main: mainLogo,
    text: textLogo,
    compact: mascotLogo,
  }

  const logoSrc = logoMap[variant]

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <img src={logoSrc} alt="Nutelyt" className="h-8 w-auto object-contain" />
      {withLabel && variant === "main" && (
        <span className="text-base font-semibold tracking-tight text-current">
          Nutelyt <span className="font-normal opacity-70">Admin</span>
        </span>
      )}
    </div>
  )
}
