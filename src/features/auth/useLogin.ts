import { useMutation } from "@tanstack/react-query"
import { login } from "@/services/authentication.services"

export function useLogin() {
  return useMutation({
    mutationFn: login,
  })
}
