import { Navigate } from "react-router-dom"
import { useAppSelector } from "@/redux/hooks"
import { ROUTE } from "@/models/routePath"

export default function RootRedirect() {
  const { user, isAuthenticated } = useAppSelector((state) => state.user)

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTE.LOGIN} replace />
  }

  if (user.role !== "ADMIN") {
    return <Navigate to={ROUTE.FORBIDDEN} replace />
  }

  return <Navigate to={ROUTE.ADMIN_DASHBOARD} replace />
}
