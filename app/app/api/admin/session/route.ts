import { NextRequest, NextResponse } from "next/server";
import { adminCookieName, sessionValid } from "../../../../lib/admin-session";

export async function GET(request: NextRequest) {
  const ok = sessionValid(request.cookies.get(adminCookieName())?.value);
  return NextResponse.json({ ok });
}
