import { cookies } from "next/headers";

export const AUTH_COOKIE = "dug_cms_session";

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || "admin123";
}

export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return store.get(AUTH_COOKIE)?.value === "authenticated";
}
