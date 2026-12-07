import { loadChristmasTree } from "../../../lib/cards/cards-client";

export async function GET() {
  try {
    return Response.json(await loadChristmasTree());
  } catch {
    return Response.json({ error: "El servicio de cartas no responde." }, { status: 502 });
  }
}
