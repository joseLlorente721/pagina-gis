import { NextResponse } from "next/server";
import { addOpened, claimOpened, readOpened } from "../../../lib/opened-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const book = await readOpened();
  return NextResponse.json(book);
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { id?: unknown; ids?: unknown } | null;
  if (!body) return NextResponse.json({ error: "Malformed." }, { status: 400 });
  if (typeof body.id === "string") {
    const book = await claimOpened(body.id);
    return NextResponse.json(book);
  }
  if (Array.isArray(body.ids)) {
    const book = await addOpened(body.ids.filter((id): id is string => typeof id === "string"));
    return NextResponse.json(book);
  }
  return NextResponse.json({ error: "Malformed." }, { status: 400 });
}
