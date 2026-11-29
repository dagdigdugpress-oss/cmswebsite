import { NextResponse } from "next/server";
import { readImageBytes } from "@/lib/github";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const result = await readImageBytes(decodeURIComponent(name));
  if (!result) {
    return new NextResponse("Not found", { status: 404 });
  }
  return new NextResponse(new Uint8Array(result.buf), {
    headers: {
      "Content-Type": result.mime,
      "Cache-Control": "no-store",
    },
  });
}
