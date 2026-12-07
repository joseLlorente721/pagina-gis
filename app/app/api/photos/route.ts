import { access, readdir } from "fs/promises";
import path from "path";
import { loadBotPhotos } from "../../../lib/bot/photo-client";
import listed from "../../../lib/photo-list.json";

const extensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);

export const dynamic = "force-dynamic";

export async function GET() {
  const photos = await localPhotos();
  const baked: string[] = listed.photos;
  for (const photo of baked) {
    if (!photos.includes(photo)) photos.push(photo);
  }
  if (process.env.NETLIFY === "true" && !process.env.BOT_URL) {
    return Response.json({ photos });
  }
  try {
    photos.push(...(await loadBotPhotos()));
  } catch {
    /* The bot keeps the Telegram photos. Local files still fall without it. */
  }
  return Response.json({ photos });
}

async function localPhotos() {
  const root = path.join(process.cwd(), "public", "images");
  const photos: string[] = [];
  try {
    await access(path.join(root, "us.jpg"));
    photos.push("/images/us.jpg");
  } catch {
    /* The couple photo is optional. */
  }
  try {
    const files = await readdir(path.join(root, "her"));
    files
      .filter((file) => extensions.has(path.extname(file).toLowerCase()))
      .sort()
      .forEach((file) => photos.push(`/images/her/${encodeURIComponent(file)}`));
  } catch {
    /* No her folder yet. */
  }
  return photos;
}
