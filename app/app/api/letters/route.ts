import { NextResponse } from "next/server";
import { readLetters, saveLetter } from "../../../lib/letters-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "cache-control": "no-store" };

export async function GET() {
  const book = await readLetters();
  return NextResponse.json(book, { headers: noStore });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { id?: unknown; value?: unknown } | null;
  if (!body || typeof body.id !== "string" || typeof body.value !== "string") {
    return NextResponse.json({ error: "Malformed." }, { status: 400 });
  }
  const book = await saveLetter(body.id, body.value);
  return NextResponse.json(book, { headers: noStore });
}
