import { NextResponse } from "next/server";
import { AUTH_COOKIE, getAdminPassword, isAuthenticated } from "@/lib/auth";

export async function GET() {
  const ok = await isAuthenticated();
  return NextResponse.json({ authenticated: ok });
}

export async function POST(req: Request) {
  const body = (await req.json()) as { password?: string };
  if (body.password !== getAdminPassword()) {
    return NextResponse.json({ error: "Password salah." }, { status: 401 });
  }
  const res = NextResponse.json({ authenticated: true });
  res.cookies.set(AUTH_COOKIE, "authenticated", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.delete(AUTH_COOKIE);
  return res;
}
