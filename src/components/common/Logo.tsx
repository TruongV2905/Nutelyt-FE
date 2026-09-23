import mainLogo from "@/assests/nutelyt-logo-full.png"
import iconLogo from "@/assests/nutelyt-icon.png"
import textLogo from "@/assests/nutelyt-text-logo.jpg"
import mascotLogo from "@/assests/linh-vat-robot-nutelyt.jpg"
import { cn } from "cn"

interface LogoProps {
  className?: string
  withLabel?: boolean
  variant?: "main" | "icon" | "text" | "compact"
}

export function Logo({ className, withLabel = true, variant = "main" }: LogoProps) {
  const logoMap = {
    main: mainLogo,
    icon: iconLogo,
    text: textLogo,
    compact: mascotLogo,
  }

  const logoSrc = logoMap[variant]

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <img
        src={logoSrc}
        alt="Nutelyt"
        className={cn("w-auto object-contain", variant === "icon" ? "h-6" : "h-8")}
      />
      {withLabel && variant === "main" && (
        <span className="text-base font-semibold tracking-tight text-current">
          Nutelyt <span className="font-normal opacity-70">Admin</span>
        </span>
      )}
    </div>
  )
}
