import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { LoaderCircleIcon, LockIcon } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { loginSchema } from "@/schemas/login.schema"
import type { LoginInput } from "@/schemas/login.schema"
import { useLogin } from "@/features/auth/useLogin"
import { saveAccessToken } from "@/services/authentication.services"
import { decodeAccessToken } from "@/utils/jwt"
import { useAppDispatch } from "@/redux/hooks"
import { setUser } from "@/redux/features/userSlice"
import { ROUTE } from "@/models/routePath"

export default function LoginPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const loginMutation = useLogin()

  const [values, setValues] = useState<LoginInput>({ email: "", password: "" })
  const [errors, setErrors] = useState<Partial<Record<keyof LoginInput, string>>>({})

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    const parsed = loginSchema.safeParse(values)
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof LoginInput, string>> = {}
      for (const issue of parsed.error.issues) {
        fieldErrors[issue.path[0] as keyof LoginInput] = issue.message
      }
      setErrors(fieldErrors)
      return
    }
    setErrors({})

    try {
      const res = await loginMutation.mutateAsync(parsed.data)
      const accessToken = res.result.accessToken
      const claims = decodeAccessToken(accessToken)

      if (!claims || claims.role !== "ADMIN") {
        toast.error("Tài khoản không có quyền quản trị")
        return
      }

      saveAccessToken(accessToken)
      dispatch(
        setUser({
          id: claims.sub,
          email: claims.email,
          role: claims.role,
        }),
      )
      navigate(ROUTE.ADMIN_DASHBOARD, { replace: true })
    } catch (error) {
      const err = error as { response?: { data?: { message?: string } } }
      toast.error(err.response?.data?.message ?? "Đăng nhập thất bại, vui lòng thử lại")
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <LockIcon className="size-4" />
          Đăng nhập quản trị
        </CardTitle>
        <CardDescription>Dành riêng cho tài khoản ADMIN của Nutelyt.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="username"
              value={values.email}
              onChange={(e) => setValues((prev) => ({ ...prev, email: e.target.value }))}
              aria-invalid={Boolean(errors.email)}
              placeholder="admin@example.com"
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="password">Mật khẩu</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={values.password}
              onChange={(e) => setValues((prev) => ({ ...prev, password: e.target.value }))}
              aria-invalid={Boolean(errors.password)}
            />
            {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
          </div>
          <Button type="submit" className="mt-1 w-full" disabled={loginMutation.isPending}>
            {loginMutation.isPending && <LoaderCircleIcon className="animate-spin" />}
            {loginMutation.isPending ? "Đang đăng nhập..." : "Đăng nhập"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
