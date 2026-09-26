import { useEffect } from "react"
import { useAppDispatch, useAppSelector } from "@/redux/hooks"
import { setUser } from "@/redux/features/userSlice"
import { getAccessToken } from "@/services/authentication.services"
import { decodeAccessToken } from "@/utils/jwt"

export function useRestoreAuth() {
  const dispatch = useAppDispatch()
  const { isAuthenticated } = useAppSelector((state) => state.user)

  useEffect(() => {
    if (isAuthenticated) return

    const token = getAccessToken()
    if (!token) return

    const claims = decodeAccessToken(token)
    if (!claims) return

    dispatch(
      setUser({
        id: claims.sub,
        email: claims.email,
        role: claims.role,
      }),
    )
  }, [dispatch, isAuthenticated])
}
