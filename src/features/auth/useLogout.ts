import { useNavigate } from "react-router-dom"
import { useAppDispatch } from "@/redux/hooks"
import { logout } from "@/redux/features/userSlice"
import { clearAccessToken } from "@/services/authentication.services"
import { ROUTE } from "@/models/routePath"

export function useLogout() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  return function handleLogout() {
    clearAccessToken()
    dispatch(logout())
    navigate(ROUTE.LOGIN, { replace: true })
  }
}
