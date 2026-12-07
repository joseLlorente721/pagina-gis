import { loadBotPhoto } from "../../../../lib/bot/photo-client";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  if (!/^[a-z0-9]+$/.test(params.id)) {
    return Response.json({ error: "Esa foto no está." }, { status: 404 });
  }
  try {
    const photo = await loadBotPhoto(params.id);
    return new Response(photo.bytes, {
      headers: {
        "content-type": photo.type,
        "cache-control": "private, max-age=60",
      },
    });
  } catch {
    return Response.json({ error: "Esa foto no está." }, { status: 404 });
  }
}
