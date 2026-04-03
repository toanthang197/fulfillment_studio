import { NextResponse } from "next/server";
import { createDesign } from "@/lib/server/designs";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const payload = await request.json();
  const result = await createDesign(payload);
  return NextResponse.json({ id: result.id, file: result.file, design: result.record });
}
