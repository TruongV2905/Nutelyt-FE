interface AccessTokenClaims {
  sub: string;
  email: string;
  code: string;
  role: "ADMIN" | "CLIENT";
  exp: number;
}

export function decodeAccessToken(token: string): AccessTokenClaims | null {
  try {
    const payload = token.split(".")[1];
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(normalized)
        .split("")
        .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join(""),
    );
    return JSON.parse(json) as AccessTokenClaims;
  } catch {
    return null;
  }
}

export function isTokenExpired(claims: AccessTokenClaims): boolean {
  return claims.exp * 1000 <= Date.now();
}
