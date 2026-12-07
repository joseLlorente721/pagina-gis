import { askBot } from "../../../lib/bot/bot-client";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { text?: string };
  try {
    return Response.json(await askBot(body.text || ""), { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No pude colgar la bola.";
    return Response.json({ error: message }, { status: 502 });
  }
}
