import type { ReactNode } from "react"
import { useRestoreAuth } from "@/hooks/useRestoreAuth"

interface AuthInitializerProps {
  children: ReactNode
}

export function AuthInitializer({ children }: AuthInitializerProps) {
  useRestoreAuth()
  return children
}
