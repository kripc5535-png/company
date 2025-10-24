// app/api/auth/reset/route.ts
import { NextResponse } from "next/server";

export async function GET() {
  const response = NextResponse.json({ message: "Session cleared" });

  // เคลียร์ cookie
  response.cookies.set("next-auth.session-token", "", { maxAge: 0 });
  response.cookies.set("__Secure-next-auth.session-token", "", { maxAge: 0 });

  return response;
}
