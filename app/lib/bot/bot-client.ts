export interface WrittenCard {
  id: string;
  label: string;
}

export async function askBot(text: string): Promise<WrittenCard> {
  const base = process.env.BOT_URL || "http://127.0.0.1:4002";
  const response = await fetch(`${base}/messages`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text }),
    cache: "no-store",
  });
  const body = (await response.json().catch(() => ({}))) as { error?: string; id?: string; label?: string };
  if (!response.ok) throw new Error(body.error || `bot responded ${response.status}`);
  return { id: body.id || "", label: body.label || "" };
}
