import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { deleteMedia, listMedia, uploadMedia } from "@/lib/github";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const items = await listMedia();
    return NextResponse.json({ items });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat media." },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { filename: string; base64: string };
    if (!body.filename || !body.base64) {
      return NextResponse.json({ error: "Nama file dan isi base64 wajib diisi." }, { status: 400 });
    }
    if (!/\.(png|jpe?g|webp|avif|gif)$/i.test(body.filename)) {
      return NextResponse.json(
        { error: "Format file tidak diizinkan. Gunakan PNG, JPG, WebP, AVIF, atau GIF." },
        { status: 400 },
      );
    }
    const approxBytes = Math.ceil((body.base64.length * 3) / 4);
    if (approxBytes > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Ukuran file maksimal 5 MB." }, { status: 400 });
    }
    const item = await uploadMedia(body.filename, body.base64);
    return NextResponse.json({ item });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengupload media." },
      { status: 500 },
    );
  }
}

export async function DELETE(req: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(req.url);
    const name = searchParams.get("name");
    if (!name) {
      return NextResponse.json({ error: "Parameter name wajib diisi." }, { status: 400 });
    }
    await deleteMedia(name);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus media." },
      { status: 500 },
    );
  }
}
