import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAppSelector } from "@/redux/hooks"
import { ROUTE } from "@/models/routePath"

export default function ProtectedRoute() {
  const { user, isAuthenticated } = useAppSelector((state) => state.user)
  const location = useLocation()

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTE.LOGIN} replace state={{ from: location }} />
  }

  if (user.role !== "ADMIN") {
    return <Navigate to={ROUTE.FORBIDDEN} replace />
  }

  return <Outlet />
}
