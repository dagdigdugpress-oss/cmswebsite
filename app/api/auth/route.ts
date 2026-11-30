import { NextResponse } from "next/server";
import { AUTH_COOKIE, createSessionToken, isAuthenticated, verifyPassword } from "@/lib/auth";

const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function getClientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export async function GET() {
  const ok = await isAuthenticated();
  return NextResponse.json({ authenticated: ok });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const now = Date.now();
  const record = attempts.get(ip);

  if (record && record.resetAt > now && record.count >= MAX_ATTEMPTS) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan login. Coba lagi dalam 15 menit." },
      { status: 429 },
    );
  }

  const body = (await req.json()) as { password?: string };
  if (!body.password || !verifyPassword(body.password)) {
    const nextCount = record && record.resetAt > now ? record.count + 1 : 1;
    attempts.set(ip, { count: nextCount, resetAt: now + WINDOW_MS });
    return NextResponse.json({ error: "Password salah." }, { status: 401 });
  }

  attempts.delete(ip);
  const res = NextResponse.json({ authenticated: true });
  res.cookies.set(AUTH_COOKIE, createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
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
