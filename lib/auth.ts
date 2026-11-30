import crypto from "node:crypto";
import { cookies } from "next/headers";

export const AUTH_COOKIE = "dug_cms_session";

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || "admin123";
}

function signToken(secret: string): string {
  return crypto.createHmac("sha256", secret).update("dug_cms_v1").digest("hex");
}

export function createSessionToken(): string {
  return signToken(getAdminPassword());
}

export function verifyPassword(input: string): boolean {
  const expected = getAdminPassword();
  const a = Buffer.from(input, "utf-8");
  const b = Buffer.from(expected, "utf-8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const val = store.get(AUTH_COOKIE)?.value;
  if (!val) return false;
  const expected = signToken(getAdminPassword());
  const a = Buffer.from(val, "utf-8");
  const b = Buffer.from(expected, "utf-8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
