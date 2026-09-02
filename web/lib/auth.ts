'use client';

// The admin token lives in localStorage - this is a single-operator personal
// site (per the spec: "only the authenticated administrator" needs access),
// so a lightweight client-held JWT is enough; no session/cookie infrastructure.
const TOKEN_KEY = 'writing_platform_admin_token';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}
