import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getModeInfo, readSiteContent, writeSiteContent } from "@/lib/github";
import type { SiteContent } from "@/lib/types";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const [{ content }, mode] = await Promise.all([readSiteContent(), Promise.resolve(getModeInfo())]);
    return NextResponse.json({ content, mode });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal membaca konten." },
      { status: 500 },
    );
  }
}

export async function PUT(req: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { content: SiteContent; message?: string };
    if (!body.content) {
      return NextResponse.json({ error: "Payload content kosong." }, { status: 400 });
    }
    const result = await writeSiteContent(
      body.content,
      body.message || "chore(cms): update site content",
    );
    return NextResponse.json({ ok: true, mode: getModeInfo(), ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan konten." },
      { status: 500 },
    );
  }
}
