import { NextResponse } from "next/server";
import { addOpened, claimOpened, readOpened } from "../../../lib/opened-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "cache-control": "no-store" };

export async function GET() {
  const book = await readOpened();
  return NextResponse.json(book, { headers: noStore });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { id?: unknown; ids?: unknown } | null;
  if (!body) return NextResponse.json({ error: "Malformed." }, { status: 400 });
  if (typeof body.id === "string") {
    const book = await claimOpened(body.id);
    return NextResponse.json(book, { headers: noStore });
  }
  if (Array.isArray(body.ids)) {
    const book = await addOpened(body.ids.filter((id): id is string => typeof id === "string"));
    return NextResponse.json(book, { headers: noStore });
  }
  return NextResponse.json({ error: "Malformed." }, { status: 400 });
}
