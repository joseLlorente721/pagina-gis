import { NextRequest, NextResponse } from "next/server";
import { adminCookieName, sessionValid } from "../../../../lib/admin-session";
import { resetOpened } from "../../../../lib/opened-store";

export async function POST(request: NextRequest) {
  if (!sessionValid(request.cookies.get(adminCookieName())?.value)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  try {
    const book = await resetOpened();
    return NextResponse.json({ ok: true, ...book }, { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500, headers: { "cache-control": "no-store" } });
  }
}
