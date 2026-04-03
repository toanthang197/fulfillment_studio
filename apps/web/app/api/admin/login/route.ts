import { NextResponse } from "next/server";
import { adminCookieName, createAdminSessionToken, isValidAdminCredentials } from "@/lib/server/admin-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { email, password } = (await request.json()) as { email?: string; password?: string };

  if (!email || !password || !isValidAdminCredentials(email, password)) {
    return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(adminCookieName(), createAdminSessionToken(email), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14
  });

  return response;
}
