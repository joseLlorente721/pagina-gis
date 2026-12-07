import { access, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.join(process.cwd(), "public", "images");
const extensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const photos = [];

try {
  await access(path.join(root, "us.jpg"));
  photos.push("/images/us.jpg");
} catch {
  /* The couple photo is optional. */
}

try {
  const files = await readdir(path.join(root, "her"));
  for (const file of files.sort()) {
    if (extensions.has(path.extname(file).toLowerCase())) {
      photos.push(`/images/her/${encodeURIComponent(file)}`);
    }
  }
} catch {
  /* No her folder yet. */
}

await writeFile(
  path.join(process.cwd(), "lib", "photo-list.json"),
  `${JSON.stringify({ photos }, null, 2)}\n`,
);
