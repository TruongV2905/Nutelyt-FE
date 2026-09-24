import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { EyeIcon, EyeOffIcon, LoaderCircleIcon, LockIcon, MailIcon } from "lucide-react"
import mascotIcon from "@/assests/linh-vat-robot-nutelyt.jpg"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { loginSchema } from "@/schemas/login.schema"
import type { LoginInput } from "@/schemas/login.schema"
import { useLogin } from "@/features/auth/useLogin"
import { getApiErrorMessage } from "@/hooks/userAPI"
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
  const [showPassword, setShowPassword] = useState(false)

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
      toast.error(getApiErrorMessage(error, "Đăng nhập thất bại, vui lòng thử lại"))
    }
  }

  return (
    <Card className="border-border/60 gap-5 py-7 shadow-xl shadow-black/5">
      <CardHeader className="justify-items-center text-center">
        <img
          src={mascotIcon}
          alt=""
          className="mb-1 size-16 rounded-full object-cover shadow-md ring-4 ring-accent"
        />
        <CardTitle className="text-xl">Đăng nhập quản trị</CardTitle>
        <CardDescription>Dành riêng cho tài khoản ADMIN của Nutelyt</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <MailIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                autoComplete="username"
                value={values.email}
                onChange={(e) => setValues((prev) => ({ ...prev, email: e.target.value }))}
                aria-invalid={Boolean(errors.email)}
                placeholder="admin@example.com"
                className="h-10 pl-8"
              />
            </div>
            {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="password">Mật khẩu</Label>
            <div className="relative">
              <LockIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={values.password}
                onChange={(e) => setValues((prev) => ({ ...prev, password: e.target.value }))}
                aria-invalid={Boolean(errors.password)}
                className="h-10 pr-9 pl-8"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                tabIndex={-1}
              >
                {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
          </div>
          <Button type="submit" size="lg" className="mt-1 w-full shadow-md shadow-primary/20" disabled={loginMutation.isPending}>
            {loginMutation.isPending && <LoaderCircleIcon className="animate-spin" />}
            {loginMutation.isPending ? "Đang đăng nhập..." : "Đăng nhập"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
