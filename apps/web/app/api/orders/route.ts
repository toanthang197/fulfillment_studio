import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const payload = await request.json();
  const id = randomUUID();
  const directory = join(process.cwd(), "data", "orders");
  const file = join(directory, `${id}.json`);

  await mkdir(directory, { recursive: true });
  await writeFile(
    file,
    JSON.stringify(
      {
        id,
        createdAt: new Date().toISOString(),
        status: "new",
        ...payload
      },
      null,
      2
    )
  );

  return NextResponse.json({ id, file });
}
