export async function loadBotPhotos(): Promise<string[]> {
  const base = process.env.BOT_URL || "http://127.0.0.1:4002";
  const response = await fetch(`${base}/photos`, { cache: "no-store" });
  if (!response.ok) throw new Error(`bot responded ${response.status}`);
  const body = (await response.json()) as { photos?: { id?: string }[] };
  return (body.photos || []).flatMap((photo) => (photo.id ? [`/api/photos/${photo.id}`] : []));
}

export async function loadBotPhoto(id: string): Promise<{ bytes: ArrayBuffer; type: string }> {
  const base = process.env.BOT_URL || "http://127.0.0.1:4002";
  const response = await fetch(`${base}/photos/${encodeURIComponent(id)}`, { cache: "no-store" });
  if (!response.ok) throw new Error(`bot responded ${response.status}`);
  return {
    bytes: await response.arrayBuffer(),
    type: response.headers.get("content-type") || "image/jpeg",
  };
}
