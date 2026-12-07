import type { GiftContent } from "../types";

export async function loadChristmasTree(): Promise<GiftContent> {
  const base = process.env.CARDS_URL || "http://127.0.0.1:4001";
  const response = await fetch(`${base}/trees/christmas`, { cache: "no-store" });
  if (!response.ok) throw new Error(`cards responded ${response.status}`);
  return (await response.json()) as GiftContent;
}
