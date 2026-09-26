import api from "@/configs/api";
import type { APIResponse } from "@/types/common.starter";
import type { LoginInput } from "@/schemas/login.schema";

export interface LoginResult {
  accessToken: string;
}

export async function login(payload: LoginInput) {
  const { data } = await api.post<APIResponse<LoginResult>>(
    "/api/auth/login",
    payload,
  );
  return data;
}

const ACCESS_TOKEN_KEY = "accessToken";

export function saveAccessToken(token: string) {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function clearAccessToken() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
}
